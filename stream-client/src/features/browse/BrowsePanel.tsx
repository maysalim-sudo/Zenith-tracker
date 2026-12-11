import { Check, ChevronDown, Pin } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { browseLabel, COUNTRIES, GENRES, presetsFor, sameFilter, SORTS, TAGS, tagsFor, withType, type BrowseFilter } from '@/lib/browse';
import { getSettings, pinFilter, setSettings, unpinRow, useSettings } from '@/store/settings';
import { showSnack } from '@/store/snack';
import { toast } from '@/store/toast';
import { Chip, Group, Press, Row, Sheet, Txt } from '@/ui/kit';
import { useTheme } from '@/ui/theme';

type Picker = 'type' | 'country' | 'genre' | 'tag' | 'sort' | null;
interface Option {
  key: string;
  label: string;
}

/**
 * Browse's controls: one-tap quick picks (K-dramas, Anime…), five filters that
 * open a picker each, and Pin to Home, which turns the filter into a Home row.
 */
export function BrowsePanel({ filter, onChange, gutter }: { filter: BrowseFilter; onChange: (f: BrowseFilter) => void; gutter: number }) {
  const t = useTheme();
  const { home, adultTitles } = useSettings();
  const [picker, setPicker] = useState<Picker>(null);
  const pinned = home.pinned.find((p) => sameFilter(p.filter, filter));

  const country = COUNTRIES.find((c) => c.code === filter.country);
  const genre = GENRES[filter.type].find((g) => g.id === filter.genre);
  const tag = TAGS.find((x) => x.key === filter.tag);
  const sort = SORTS.find((s) => s.key === filter.sort)!;

  const togglePin = () => {
    const name = browseLabel(filter);
    if (pinned) {
      const before = getSettings().home;
      setSettings(unpinRow(getSettings(), pinned.id));
      showSnack({ message: `Removed ${name} from Home`, undo: () => setSettings({ home: before }) });
      return;
    }
    const patch = pinFilter(getSettings(), filter, Date.now().toString(36));
    if (!patch) {
      toast.error('Home has as many pinned rows as it can hold. Remove one in Settings › Home rows.');
      return;
    }
    const before = getSettings().home;
    setSettings(patch);
    showSnack({ message: `Pinned ${name} to Home`, undo: () => setSettings({ home: before }) });
  };

  const options: Record<Exclude<Picker, null>, { title: string; items: Option[]; selected: string; pick: (key: string) => void }> = {
    type: {
      title: 'Series or movies',
      items: [
        { key: 'tv', label: 'Series' },
        { key: 'movie', label: 'Movies' },
      ],
      selected: filter.type,
      pick: (k) => onChange(withType(filter, k as BrowseFilter['type'])),
    },
    country: {
      title: 'Made in',
      items: [{ key: '', label: 'Anywhere' }, ...COUNTRIES.map((c) => ({ key: c.code, label: c.label }))],
      selected: filter.country ?? '',
      pick: (k) => onChange({ ...filter, country: k || null }),
    },
    genre: {
      title: 'Genre',
      items: [{ key: '', label: 'Any genre' }, ...GENRES[filter.type].map((g) => ({ key: String(g.id), label: g.label }))],
      selected: filter.genre ? String(filter.genre) : '',
      pick: (k) => onChange({ ...filter, genre: k ? Number(k) : null }),
    },
    tag: {
      title: 'Tag',
      items: [{ key: '', label: 'Any tag' }, ...tagsFor(adultTitles).map((x) => ({ key: x.key, label: x.label }))],
      selected: filter.tag ?? '',
      pick: (k) => onChange({ ...filter, tag: (k || null) as BrowseFilter['tag'] }),
    },
    sort: {
      title: 'Order',
      items: SORTS.map((s) => ({ key: s.key, label: s.label })),
      selected: filter.sort,
      pick: (k) => onChange({ ...filter, sort: k as BrowseFilter['sort'] }),
    },
  };
  const open = picker ? options[picker] : null;

  return (
    <View style={{ gap: t.space.sm, paddingBottom: t.space.md, flexShrink: 0 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, flexShrink: 0 }} contentContainerStyle={{ gap: t.space.sm, paddingHorizontal: gutter }}>
        {presetsFor(adultTitles).map((p) => (
          <Chip key={p.id} label={p.label} selected={sameFilter(p.filter, filter)} onPress={() => onChange(p.filter)} />
        ))}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, flexShrink: 0 }} contentContainerStyle={{ gap: t.space.sm, paddingHorizontal: gutter, alignItems: 'center' }}>
        <FilterButton label={filter.type === 'tv' ? 'Series' : 'Movies'} a11y="Series or movies" onPress={() => setPicker('type')} />
        <FilterButton label={country?.label ?? 'Anywhere'} a11y="Made in" active={!!country} onPress={() => setPicker('country')} />
        <FilterButton label={genre?.label ?? 'Any genre'} a11y="Genre" active={!!genre} onPress={() => setPicker('genre')} />
        <FilterButton label={tag?.label ?? 'Any tag'} a11y="Tag" active={!!tag} onPress={() => setPicker('tag')} />
        <FilterButton label={sort.label} a11y="Order" onPress={() => setPicker('sort')} />
        <FilterButton label={pinned ? 'On Home' : 'Pin to Home'} a11y={pinned ? `Remove ${browseLabel(filter)} from Home` : `Pin ${browseLabel(filter)} to Home`} icon="pin" active={!!pinned} onPress={togglePin} />
      </ScrollView>
      <Sheet visible={!!open} onClose={() => setPicker(null)} title={open?.title}>
        <ScrollView contentContainerStyle={{ paddingHorizontal: t.space.lg, paddingBottom: t.space.lg }}>
          {open ? (
            <Group>
              {open.items.map((o) => (
                <Row
                  key={o.key || 'any'}
                  title={o.label}
                  right={o.key === open.selected ? <Check size={t.size.icon.md} color={t.c.accent} /> : undefined}
                  onPress={() => {
                    open.pick(o.key);
                    setPicker(null);
                  }}
                />
              ))}
            </Group>
          ) : null}
        </ScrollView>
      </Sheet>
    </View>
  );
}

function FilterButton({ label, a11y, active, icon, onPress }: { label: string; a11y: string; active?: boolean; icon?: 'pin'; onPress: () => void }) {
  const t = useTheme();
  const color = active ? t.c.accent : t.c.text;
  return (
    <Press
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={icon ? a11y : `${a11y}: ${label}`}
      hitSlop={(t.size.touch - t.size.chip) / 2}
      style={{
        height: t.size.chip,
        paddingHorizontal: t.space.md,
        borderRadius: t.radius.pill,
        flexDirection: 'row',
        alignItems: 'center',
        gap: t.space.xs,
        borderWidth: 1,
        borderColor: active ? t.c.accent : t.c.outline,
      }}
    >
      {icon ? <Pin size={t.size.icon.sm} color={color} /> : null}
      <Txt variant="meta" color={color}>
        {label}
      </Txt>
      {icon ? null : <ChevronDown size={t.size.icon.sm} color={color} />}
    </Press>
  );
}
