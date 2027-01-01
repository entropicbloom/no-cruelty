#!/bin/sh
# Icons and start pictures of the iOS and Android app from public/icon.svg: sh scripts/app_icons.sh
# Needs rsvg-convert and magick (brew install librsvg imagemagick). The results are committed.
set -eu
cd "$(dirname "$0")/.."
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
box='viewBox="-0.51 1.24 23.91 23.91"'
# the whole square without round corners (the phones cut their own)
sed 's/ rx="5.26"//' public/icon.svg > "$tmp/square.svg"
# the cow alone, on Android's larger canvas: 72 of 108 parts are visible, so it looks like the web icon
sed -e 's/<rect [^>]*\/>//' -e "s/$box/viewBox=\"-6.49 -4.74 35.87 35.87\"/" public/icon.svg > "$tmp/cow.svg"
# the cow alone, small in the middle of a large picture, for the start of the iOS app
sed -e 's/<rect [^>]*\/>//' -e "s/$box/viewBox=\"-36.4 -34.5 95.6 95.6\"/" public/icon.svg > "$tmp/start.svg"
png() { magick "$1" -strip "$2"; }

ios=ios/App/App/Assets.xcassets
rsvg-convert -w 1024 -h 1024 "$tmp/square.svg" -o "$tmp/icon.png"
magick "$tmp/icon.png" -alpha off -strip PNG24:"$ios/AppIcon.appiconset/AppIcon-512@2x.png"
rsvg-convert -w 2732 -h 2732 "$tmp/start.svg" -o "$tmp/start.png"
magick "$tmp/start.png" -background '#8ccdf5' -flatten -strip PNG8:"$ios/Splash.imageset/splash-2732x2732.png"
for n in 1 2; do cp "$ios/Splash.imageset/splash-2732x2732.png" "$ios/Splash.imageset/splash-2732x2732-$n.png"; done

# Android 7.0 and 7.1 know no adaptive icons: the square one of the web, and a round one
sed 's/ rx="5.26"/ rx="12"/' public/icon.svg > "$tmp/round.svg"
for d in mdpi:48 hdpi:72 xhdpi:96 xxhdpi:144 xxxhdpi:192; do
  rsvg-convert -w "${d#*:}" -h "${d#*:}" public/icon.svg -o "$tmp/old.png"
  png "$tmp/old.png" "android/app/src/main/res/mipmap-${d%:*}/ic_launcher.png"
  rsvg-convert -w "${d#*:}" -h "${d#*:}" "$tmp/round.svg" -o "$tmp/old.png"
  png "$tmp/old.png" "android/app/src/main/res/mipmap-${d%:*}/ic_launcher_round.png"
done

for d in mdpi:108 hdpi:162 xhdpi:216 xxhdpi:324 xxxhdpi:432; do
  rsvg-convert -w "${d#*:}" -h "${d#*:}" "$tmp/cow.svg" -o "$tmp/fg.png"
  png "$tmp/fg.png" "android/app/src/main/res/mipmap-${d%:*}/ic_launcher_foreground.png"
done
echo ok
