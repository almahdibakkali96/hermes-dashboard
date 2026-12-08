#!/usr/bin/env bash
# Export the Facebook posts from brand/facebook/src/*.html with headless Chrome.  Usage (Git Bash): bash brand/facebook/render.sh
set -e
cd "$(dirname "$0")"
CHROME="${CHROME:-/c/Program Files/Google/Chrome/Application/chrome.exe}"
PROFILE="$(mktemp -d)"
ROOT="$(pwd -W 2>/dev/null || pwd)"
shot() { # shot <html> <n> <w> <h> <out.png>
  "$CHROME" --headless=new --user-data-dir="$PROFILE" --hide-scrollbars --force-device-scale-factor=1 --allow-file-access-from-files \
    --virtual-time-budget=8000 --window-size="$3,$4" --screenshot="$ROOT/$5" "file:///$ROOT/src/$1?s=$2" 2>/dev/null
  echo "  $5"
}
mkdir -p 01-quiz 02-tide-ranking 03-two-hours-stories
echo "01 quiz (photo)";            shot fb-01-quiz.html 1 1080 1350 01-quiz/post.png
echo "02 tide ranking (carousel)"; for i in 1 2 3 4 5 6 7 8; do shot fb-02-tide-ranking.html $i 1080 1350 02-tide-ranking/slide-$i.png; done
echo "03 two hours (stories)";     for i in 1 2 3; do shot fb-03-two-hours.html $i 1080 1920 03-two-hours-stories/story-$i.png; done
mkdir -p 04-group-tide-matters
echo "04 group post (photo)";      shot fb-04-group-tide-matters.html 1 1080 1350 04-group-tide-matters/post.png
mkdir -p 05-highlight-covers 06-stories
echo "05 highlight covers";        for i in 1 2 3 4; do shot fb-05-highlight-covers.html $i 1080 1920 05-highlight-covers/story-$i.png; done
                                   for i in 5 6 7 8; do shot fb-05-highlight-covers.html $i 1080 1080 05-highlight-covers/cover-$((i-4)).png; done
mkdir -p 07-updates-story
echo "07 updates story";          shot fb-05-highlight-covers.html 9 1080 1920 07-updates-story/story-1.png
echo "06 stories";                 for i in 1 2; do shot fb-06-stories.html $i 1080 1920 06-stories/story-$i.png; done
