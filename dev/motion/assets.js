// The site embeds the same frames, with its own public paths for these files.
const siteFiles={
 'images/projects/podium.jpg':'/images/achievements/sydney-2019/hero-podium.jpg',
 'images/projects/thailand-award.jpg':'/images/achievements/saint-gorazd-2023/award-ceremony-live-tv.jpg',
 'media/2018.webp':'/timeline/2018.webp',
 'media/line-following.webm':'/test-samples/project-modal/assets/rook/line-following.webm'
}
window.reviewAsset=file=>(location.href==='about:srcdoc'&&siteFiles[file])||'/'+file
