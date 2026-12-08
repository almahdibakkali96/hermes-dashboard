#!/usr/bin/env bash
# Re-export the ArabTides brand PNGs from the HTML sources in brand/src.
# Usage (from Git Bash):  bash brand/render.sh
set -e
cd "$(dirname "$0")"
CHROME="${CHROME:-/c/Program Files/Google/Chrome/Application/chrome.exe}"
PROFILE="$(mktemp -d)"
ROOT="$(pwd -W 2>/dev/null || pwd)"
SRC="file:///$ROOT/src"

shot() { # shot <html> <query> <width> <height> <out.png>
  "$CHROME" --headless=new --user-data-dir="$PROFILE" --hide-scrollbars --force-device-scale-factor=1 --default-background-color=00000000 \
    --virtual-time-budget=6000 --window-size="$3,$4" --screenshot="$ROOT/$5" "$SRC/$1?$2" 2>/dev/null
  echo "  $5"
}

echo "Instagram — launch carousel"
for i in 1 2 3 4 5 6 7; do shot ig-01-launch.html "s=$i" 1080 1350 "instagram/01-launch/slide-$i.png"; done

if [ -f src/ig-02-full-moon.html ]; then
  echo "Instagram — full moon carousel"
  for i in 1 2 3 4 5 6 7; do shot ig-02-full-moon.html "s=$i" 1080 1350 "instagram/02-full-moon/slide-$i.png"; done
fi

for p in 03-tide-types 04-port-ranking; do
  if [ -f src/ig-$p.html ]; then
    echo "Instagram — $p carousel"
    mkdir -p "instagram/$p"
    for i in 1 2 3 4 5 6 7 8; do shot ig-$p.html "s=$i" 1080 1350 "instagram/$p/slide-$i.png"; done
  fi
done

if [ -f src/ig-07-mistakes.html ]; then
  echo "Instagram — 7 mistakes carousel"
  mkdir -p instagram/07-mistakes
  for i in 1 2 3 4 5 6 7 8 9; do shot ig-07-mistakes.html "s=$i" 1080 1350 "instagram/07-mistakes/slide-$i.png"; done
fi

if [ -f src/ig-08-pdf-notice.html ]; then
  echo "Instagram — PDF sent notice story"
  mkdir -p instagram/08-pdf-notice
  shot ig-08-pdf-notice.html "s=1" 1080 1920 "instagram/08-pdf-notice/story-1.png"
fi

if [ -f src/ig-09-guide-feedback.html ]; then
  echo "Instagram — guide feedback story"
  mkdir -p instagram/09-guide-feedback
  shot ig-09-guide-feedback.html "s=1" 1080 1920 "instagram/09-guide-feedback/story-1.png"
fi

if [ -f src/ig-10-follower-catch.html ]; then
  echo "Instagram — follower catch (2 stories + post)"
  mkdir -p instagram/10-follower-catch
  shot ig-10-follower-catch.html "s=1" 1080 1920 "instagram/10-follower-catch/story-1.png"
  shot ig-10-follower-catch.html "s=2" 1080 1920 "instagram/10-follower-catch/story-2.png"
  shot ig-10-follower-catch.html "s=3" 1080 1350 "instagram/10-follower-catch/post.png"
fi

if [ -f src/ig-11-follower-catch.html ]; then
  echo "Instagram — follower catch carousel"
  mkdir -p instagram/11-follower-catch
  for i in 1 2 3 4 5; do shot ig-11-follower-catch.html "s=$i" 1080 1350 "instagram/11-follower-catch/slide-$i.png"; done
fi

if [ -f src/ig-12-app-reply.html ]; then
  echo "Instagram — reply story: why no App Store app"
  mkdir -p instagram/12-app-reply
  shot ig-12-app-reply.html "s=1" 1080 1920 "instagram/12-app-reply/story-1.png"
fi

if [ -f src/ig-06-guide-stories.html ]; then
  echo "Instagram — guide stories"
  mkdir -p instagram/06-guide-stories
  for i in 1 2 3 4 5; do shot ig-06-guide-stories.html "s=$i" 1080 1920 "instagram/06-guide-stories/story-$i.png"; done
fi

if [ -f src/ig-05-stories.html ]; then
  echo "Instagram — full-moon week stories"
  mkdir -p instagram/05-stories
  for i in 1 2 3 4 5 6 7; do shot ig-05-stories.html "s=$i" 1080 1920 "instagram/05-stories/story-$i.png"; done
fi

if [ -f src/profile.html ]; then
  echo "Profile picture"
  shot profile.html "" 1080 1080 "instagram/00-profile-picture.png"
fi

if [ -f src/logos.html ]; then
  echo "Logos"
  shot logos.html "v=mark" 1024 1024 "logo/arabtides-mark-1024.png"
  shot logos.html "v=horizontal-dark" 1800 600 "logo/arabtides-logo-on-navy.png"
  shot logos.html "v=horizontal-light" 1800 600 "logo/arabtides-logo-on-white.png"
fi

if [ -f src/brand-guide.html ]; then
  echo "Brand guide"
  shot brand-guide.html "" 1600 2600 "brand-guide.png"
fi
if [ -f src/og.html ]; then
  echo "Open Graph image (website)"
  shot og.html "" 1200 630 "../public/og-default.png"
fi
rm -rf "$PROFILE"
