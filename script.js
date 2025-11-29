// 获取DOM元素
const audio = document.getElementById('audio-player');
const playBtn = document.getElementById('play-btn');
const disk = document.getElementById('disk');
const lyricsBox = document.getElementById('lyrics-box');
const progressBar = document.getElementById('progress-bar');
const progressArea = document.getElementById('progress-area');
const currentTimeEl = document.getElementById('current-time');
const durationEl = document.getElementById('duration');

// ⬇️⬇️⬇️ 【重点修改】请把你的 lrc 歌词全部粘贴在下面这两个反引号 `` 中间 ⬇️⬇️⬇️
const lrcString = `
[00:01.57]童年的风
[00:03.40]作词：鲁
[00:05.24]作曲：鲁
[00:07.13]编曲：鲁
[00:07.99]混音：鲁
[00:14.13]
[00:15.47]山坡上 风追着脚步跑
[00:19.16]泥巴路上 小水洼满月照
[00:22.77]鞋底溅起星星点点 闪耀的笑
[00:28.27]
[00:29.38]童年的风 是什么味道
[00:32.81]甜甜的糖 淡淡的草
[00:36.48]一转眼就跑 追不着的怀抱
[00:43.11]
[00:52.23]
[00:56.03]树荫下 候鸟停歇脚
[00:59.53]小河边 我学鱼儿漂摇
[01:03.14]手里一根柳枝 是船 是骄傲
[01:08.17]
[01:09.76]
[01:10.13]童年的风 是什么味道
[01:13.25]甜甜的糖 淡淡的草
[01:16.97]一转眼就跑 追不着的怀抱
[01:23.40]
[01:27.99]
[01:40.30]摘一颗星 也许装进口袋
[01:43.67]放一天梦 和月光对谈
[01:47.53]是谁在窗边 偷听晚风的呼唤
[01:51.62]
[01:52.48]
[01:53.88]童年的风 是什么味道
[01:57.38]甜甜的糖 淡淡的草
[02:01.07]一转眼就跑 追不着的怀抱
`;
// ⬆️⬆️⬆️ 【粘贴结束】 ⬆️⬆️⬆️


let lyricsData = [];

// 1. 页面加载时解析歌词
window.onload = () => {
    // 直接解析字符串，不再请求文件
    lyricsData = parseLrc(lrcString);
    renderLyrics(lyricsData);
};

// 2. 解析LRC格式
function parseLrc(lrcText) {
    const lines = lrcText.split('\n');
    const result = [];
    // 兼容多种时间格式：[00:00.00] 或 [00:00]
    const timeRegex = /\[(\d{2}):(\d{2})(?:\.(\d{2,3}))?\]/; 

    lines.forEach(line => {
        const match = line.match(timeRegex);
        if (match) {
            const min = parseInt(match[1]);
            const sec = parseInt(match[2]);
            // 毫秒可能是 undefined，需要处理
            const ms = match[3] ? parseFloat("0." + match[3]) : 0;
            const time = min * 60 + sec + ms;
            
            // 去掉时间标签，保留歌词内容
            const content = line.replace(/\[\d{2}:\d{2}(?:\.\d{2,3})?\]/g, '').trim();

            if (content) {
                result.push({ time, content });
            }
        }
    });
    return result;
}

// 3. 渲染歌词到界面
function renderLyrics(data) {
    const ul = document.createElement('ul');
    if (data.length === 0) {
        ul.innerHTML = '<li style="margin-top:50px;">未检测到歌词，请检查时间格式</li>';
    } else {
        data.forEach((item, index) => {
            const li = document.createElement('li');
            li.textContent = item.content;
            li.dataset.index = index;
            ul.appendChild(li);
        });
    }
    lyricsBox.innerHTML = '';
    lyricsBox.appendChild(ul);
}

// 4. 播放/暂停
playBtn.addEventListener('click', () => {
    if (audio.paused) {
        audio.play();
        playBtn.innerHTML = '❚❚';
        disk.classList.add('playing');
    } else {
        audio.pause();
        playBtn.innerHTML = '▶';
        disk.classList.remove('playing');
    }
});

// 5. 进度与歌词同步
audio.addEventListener('timeupdate', () => {
    const percent = (audio.currentTime / audio.duration) * 100;
    progressBar.style.width = `${percent}%`;
    currentTimeEl.textContent = formatTime(audio.currentTime);
    if (!isNaN(audio.duration)) durationEl.textContent = formatTime(audio.duration);

    const currentTime = audio.currentTime;
    // 优化：高亮逻辑，找到当前时间最后一句
    let activeIndex = lyricsData.findIndex((line, index) => {
        const nextLine = lyricsData[index + 1];
        return currentTime >= line.time && (!nextLine || currentTime < nextLine.time);
    });

    if (activeIndex !== -1) {
        const items = lyricsBox.querySelectorAll('li');
        if (items[activeIndex]) {
            // 移除其他高亮
            lyricsBox.querySelectorAll('.active').forEach(el => el.classList.remove('active'));
            // 添加当前高亮
            const activeItem = items[activeIndex];
            activeItem.classList.add('active');
            
            // 滚动
            activeItem.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }
});

// 6. 进度条点击
progressArea.addEventListener('click', (e) => {
    const width = progressArea.clientWidth;
    const duration = audio.duration;
    audio.currentTime = (e.offsetX / width) * duration;
    if(audio.paused) {
         audio.play();
         playBtn.innerHTML = '❚❚';
         disk.classList.add('playing');
    }
});

// 7. 时间格式化
function formatTime(seconds) {
    if (isNaN(seconds)) return "00:00";
    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    return `${min < 10 ? '0'+min : min}:${sec < 10 ? '0'+sec : sec}`;
}