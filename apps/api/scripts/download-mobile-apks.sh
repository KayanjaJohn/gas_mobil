#!/bin/sh
set -u

DOWNLOAD_DIR="${DOWNLOADS_DIR:-/app/data/downloads}"
mkdir -p "$DOWNLOAD_DIR"

download_apk() {
  name="$1"
  url="$2"
  target="$DOWNLOAD_DIR/$name"
  temporary="$target.part"

  if [ -s "$target" ]; then
    echo "[APK] Already present: $target"
    return 0
  fi

  echo "[APK] Downloading $name from Expo..."
  rm -f "$temporary"

  if curl --fail --location --silent --show-error \
      --retry 3 --retry-delay 5 --connect-timeout 30 \
      "$url" --output "$temporary"; then
    size=$(wc -c < "$temporary" | tr -d ' ')
    if [ "$size" -gt 1000000 ]; then
      mv "$temporary" "$target"
      chown nodejs:nodejs "$target"
      chmod 0644 "$target"
      echo "[APK] Downloaded $name ($size bytes)"
      return 0
    fi
    echo "[APK] Download rejected: $name was unexpectedly small ($size bytes)." >&2
  else
    echo "[APK] Download failed for $name. The Expo artifact URL may have expired." >&2
  fi

  rm -f "$temporary"
  return 1
}

download_apk "GasMobil-Customer.apk" \
  "https://expo.dev/artifacts/eas/hODVIPqlfL4oEjatRIu5Pqck0Oe7x_DXp728_PK5R5U.apk" || true

download_apk "GasMobil-Driver.apk" \
  "https://expo.dev/artifacts/eas/B52JV5g8E_Sl3l6YvhUs2Q_-LoqyvFWRVJhnypNSjVk.apk" || true

echo "[APK] Download check finished."
