# stage.sh <build name> <site name>
mkdir -p up_$1; cp out/$1-wide.mp4 up_$1/$2.mp4; cp out/$1-tall.mp4 up_$1/$2-tall.mp4
ffmpeg -v error -y -ss 0.4 -i raw/$1.mp4 -frames:v 1 -vf "crop=608:1080:656:0,scale=720:1280" -q:v 3 up_$1/$2-tall-poster.jpg
[ $1 = 0-home ] || cp out/$1.vtt ~/SJC/AI-Employee-Dashboard/projects/sjc-website/public/captions/$2.vtt
(cd ~/SJC/AI-Employee-Dashboard/projects/sjc-website && node scripts/blob-put-dir.mjs /tmp/claude-501/s/761538103771/scratchpad/sjc/vid/up_$1 sites/sjc-website/video | grep MB)
