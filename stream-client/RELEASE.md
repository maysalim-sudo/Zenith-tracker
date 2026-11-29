# Releasing Zenith Streaming

Zenith Streaming is signed with its own key, separate from Zenith Tracker's.
Create it once, yourself (keytool asks for the passwords; nobody else needs them):

```bash
keytool -genkeypair -v -keystore ~/keys/zenith-streaming.jks -alias zenith-streaming -keyalg RSA -keysize 2048 -validity 10000
```

Then add to `~/.gradle/gradle.properties` (never to the repo):

```
ZENITH_STREAMING_UPLOAD_STORE_FILE=/home/<you>/keys/zenith-streaming.jks
ZENITH_STREAMING_UPLOAD_KEY_ALIAS=zenith-streaming
ZENITH_STREAMING_UPLOAD_STORE_PASSWORD=...
ZENITH_STREAMING_UPLOAD_KEY_PASSWORD=...
```

Keep a backup of the .jks file: updates must be signed with the same key.

Build (memory-capped, phones only):

```bash
npx expo prebuild -p android
cd android && ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a --no-daemon --max-workers=2 -Pkotlin.compiler.execution.strategy=in-process
```
