document.addEventListener('DOMContentLoaded', () => {
    const dropArea = document.getElementById('drop-area');
    const fileInput = document.getElementById('file-input');
    const modeToggle = document.getElementById('mode-toggle');
    const modeDesc = document.getElementById('mode-description');
    const progressContainer = document.getElementById('progress-container');
    const progressBar = document.getElementById('progress-bar');
    const progressText = document.getElementById('progress-text');
    const dashboard = document.getElementById('dashboard');
    const resultList = document.getElementById('result-list');
    const langToggle = document.getElementById('lang-toggle');
    const clearBtn = document.getElementById('clear-btn');

    // Modal elements
    const modal = document.getElementById('compare-modal');
    const modalClose = document.getElementById('modal-close');
    const modalTitle = document.getElementById('modal-title');
    const modalSubtitle = document.getElementById('modal-subtitle');
    const modalOrigImg = document.getElementById('modal-orig-img');
    const modalOptImg = document.getElementById('modal-opt-img');
    const modalOrigSize = document.getElementById('modal-orig-size');
    const modalOptSize = document.getElementById('modal-opt-size');

    // 多言語マッピング
    const i18n = {
        en: {
            title: "Easy PNG Optimizer",
            subtitle: "Browser-based PNG optimizer that runs locally",
            modeTitle: "Compression Mode",
            modeLossless: "Quality Priority (Lossless): Preserves colors and optimizes metadata",
            modeMinify: "Size Priority (256 Colors): Reduces file size significantly",
            dropText: "Drop PNG files here",
            orText: "or click to select files",
            progressTitle: "Progress",
            resultTitle: "Results",
            clearBtn: "Clear Results",
            statusIdle: "Ready",
            statusProcessing: "Processing...",
            statusSuccess: "Success",
            statusSkipped: "Skipped",
            statusError: "Error",
            errInvalid: "Unsupported or corrupted file",
            errApng: "APNG is not supported",
            msgSkipped: "Skipped (size increased)",
            modalOriginal: "Original",
            modalOptimized: "Optimized",
            modalSkippedMsg: "The original image was retained because optimization increased the file size."
        },
        ja: {
            title: "お手軽PNGオプティマイザー",
            subtitle: "ブラウザ内で完結する安全なローカルPNG最適化ツール",
            modeTitle: "圧縮モード設定",
            modeLossless: "画質優先（ロスレス圧縮）: 色数を維持して最適化",
            modeMinify: "サイズ優先（256色減色）: ファイルサイズを極限まで削減",
            dropText: "PNGファイルをここにドロップ",
            orText: "またはクリックしてファイルを選択",
            progressTitle: "処理進捗",
            resultTitle: "処理結果",
            clearBtn: "結果をクリア",
            statusIdle: "待機",
            statusProcessing: "処理中",
            statusSuccess: "完了",
            statusSkipped: "スキップ",
            statusError: "エラー",
            errInvalid: "非対応または破損したファイルです",
            errApng: "アニメーションPNGには非対応です",
            msgSkipped: "サイズ超過のためスキップ（元ファイルを維持）",
            modalOriginal: "オリジナル",
            modalOptimized: "最適化後",
            modalSkippedMsg: "最適化によりファイルサイズが増加したため、元の画像を維持しました。"
        }
    };

    let currentLang = localStorage.getItem('png-diet-lang') || 'en';
    let queue = [];
    let isProcessing = false;
    let hideProgressTimeout = null;
    let activeUrls = []; // メモリ解放用のオブジェクトURL管理配列

    // 言語UIの更新
    function updateLanguageUI() {
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (i18n[currentLang][key]) {
                el.textContent = i18n[currentLang][key];
            }
        });
        updateModeDescription();
    }

    function updateModeDescription() {
        if (modeToggle.checked) {
            modeDesc.textContent = i18n[currentLang].modeMinify;
        } else {
            modeDesc.textContent = i18n[currentLang].modeLossless;
        }
    }

    // 言語切り替えイベント
    langToggle.addEventListener('click', () => {
        currentLang = currentLang === 'en' ? 'ja' : 'en';
        localStorage.setItem('png-diet-lang', currentLang);
        updateLanguageUI();
    });

    modeToggle.addEventListener('change', updateModeDescription);
    updateLanguageUI();

    // クリアボタンイベント（メモリを完全に解放する）
    clearBtn.addEventListener('click', () => {
        activeUrls.forEach(url => URL.revokeObjectURL(url));
        activeUrls = [];
        resultList.innerHTML = '';
        dashboard.classList.add('hidden');
        progressContainer.classList.add('hidden');
    });

    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropArea.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    ['dragenter', 'dragover'].forEach(eventName => {
        dropArea.addEventListener(eventName, () => {
            dropArea.classList.add('border-accent', 'bg-panel');
        }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropArea.addEventListener(eventName, () => {
            dropArea.classList.remove('border-accent', 'bg-panel');
        }, false);
    });

    dropArea.addEventListener('drop', handleDrop, false);
    fileInput.addEventListener('change', handleFiles, false);

    function handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        handleFiles({ target: { files } });
    }

    function handleFiles(e) {
        const files = [...e.target.files];
        if (files.length === 0) return;

        files.forEach(file => {
            queue.push({
                file,
                id: crypto.randomUUID()
            });
        });

        if (!isProcessing) {
            processQueue();
        }
        
        fileInput.value = '';
    }

    async function processQueue() {
        if (queue.length === 0) {
            isProcessing = false;
            return;
        }

        isProcessing = true;
        
        if (hideProgressTimeout) {
            clearTimeout(hideProgressTimeout);
            hideProgressTimeout = null;
        }

        progressContainer.classList.remove('hidden');
        dashboard.classList.remove('hidden');

        const currentBatch = [...queue];
        queue = [];
        const isMulti = currentBatch.length > 1;
        const zip = isMulti ? new JSZip() : null;
        let successCount = 0;

        updateProgress(0, currentBatch.length);

        for (let i = 0; i < currentBatch.length; i++) {
            const item = currentBatch[i];
            
            const listEl = createResultItem(item);
            resultList.appendChild(listEl);

            const success = await processSingleFile(item, listEl, zip);
            if (success) successCount++;

            updateProgress(i + 1, currentBatch.length);
        }

        if (isMulti && successCount > 0) {
            await downloadZip(zip);
        }

        if (queue.length > 0) {
            processQueue();
        } else {
            isProcessing = false;
            hideProgressTimeout = setTimeout(() => {
                progressContainer.classList.add('hidden');
            }, 2000);
        }
    }

    async function processSingleFile(item, listEl, zip) {
        const { file } = item;

        if (!file.name.toLowerCase().endsWith('.png') || file.size === 0) {
            updateResultItem(listEl, { status: 'error', message: i18n[currentLang].errInvalid });
            return false;
        }

        try {
            updateResultItem(listEl, { status: 'processing' });

            const buffer = await file.arrayBuffer();

            const header = new Uint8Array(buffer.slice(0, 8));
            const PNG_MAGIC = [137, 80, 78, 71, 13, 10, 26, 10];
            if (!PNG_MAGIC.every((b, i) => header[i] === b)) {
                throw new Error('Invalid PNG magic bytes');
            }

            const img = UPNG.decode(buffer);

            if (Array.isArray(img.frames) && img.frames.length > 1) {
                updateResultItem(listEl, { status: 'error', message: i18n[currentLang].errApng });
                return false;
            }

            const rgba = UPNG.toRGBA8(img)[0];
            const colors = modeToggle.checked ? 256 : 0;
            const optimizedBuffer = UPNG.encode([rgba], img.width, img.height, colors);
            
            const optimizedBlob = new Blob([optimizedBuffer], { type: 'image/png' });
            
            const originalSize = file.size;
            const optimizedSize = optimizedBlob.size;
            
            const isSkipped = optimizedSize >= originalSize;
            const finalBlob = isSkipped ? file : optimizedBlob;
            const finalSize = isSkipped ? originalSize : optimizedSize;
            
            const originalUrl = URL.createObjectURL(file);
            const optimizedUrl = URL.createObjectURL(optimizedBlob);
            activeUrls.push(originalUrl, optimizedUrl); // 解放キューに登録
            
            const previewUrl = isSkipped ? originalUrl : optimizedUrl;
            const ratio = isSkipped ? "0.0" : ((1 - (optimizedSize / originalSize)) * 100).toFixed(1);

            const resultData = {
                status: isSkipped ? 'skipped' : 'success',
                originalSize,
                optimizedSize: finalSize,
                encodedSize: optimizedSize,
                ratio,
                preview: previewUrl,
                originalUrl,
                optimizedUrl,
                fileName: file.name,
                isSkipped
            };

            updateResultItem(listEl, resultData);

            // スキップされた場合は元のファイル名、成功時は_optimizedを付与
            const optimizedFileName = isSkipped 
                ? file.name 
                : file.name.replace(/\.png$/i, '_optimized.png');

            if (zip) {
                zip.file(optimizedFileName, finalBlob);
            } else {
                downloadBlob(finalBlob, optimizedFileName);
            }

            return true;

        } catch (err) {
            console.error('Processing error:', err);
            updateResultItem(listEl, { status: 'error', message: i18n[currentLang].errInvalid });
            return false;
        }
    }

    function createResultItem(item) {
        const div = document.createElement('div');
        div.id = `item-${item.id}`;
        div.className = 'bg-panel rounded-panel p-4 border border-border flex items-center gap-4';
        
        div.innerHTML = `
            <div class="w-12 h-12 bg-bg rounded overflow-hidden flex-shrink-0 flex items-center justify-center border border-border thumb-container">
                <span class="text-xs text-muted thumbnail-placeholder">${i18n[currentLang].statusIdle}</span>
            </div>
            <div class="flex-grow min-w-0">
                <div class="truncate text-sm font-medium text-text mb-1 file-name-container"></div>
                <div class="flex gap-3 text-xs text-muted status-text">
                    <span>${i18n[currentLang].statusIdle}...</span>
                </div>
            </div>
            <div class="flex-shrink-0 status-badge">
                <span class="px-2 py-1 bg-border text-muted rounded text-xs">${i18n[currentLang].statusIdle}</span>
            </div>
        `;
        
        div.querySelector('.file-name-container').textContent = item.file.name;
        return div;
    }

    function updateResultItem(el, data) {
        const statusText = el.querySelector('.status-text');
        const statusBadge = el.querySelector('.status-badge');
        const thumbContainer = el.querySelector('.thumb-container');

        if (data.status === 'processing') {
            statusBadge.innerHTML = `<span class="px-2 py-1 bg-accent/20 text-accent rounded text-xs border border-accent/30">${i18n[currentLang].statusProcessing}</span>`;
            statusText.innerHTML = `<span>${i18n[currentLang].statusProcessing}</span>`;
            thumbContainer.innerHTML = `<span class="text-xs text-accent">...</span>`;
        } 
        else if (data.status === 'success' || data.status === 'skipped') {
            const badgeClass = data.status === 'skipped' 
                ? 'bg-yellow-900/50 text-yellow-400 border-yellow-800' 
                : 'bg-green-900/50 text-green-400 border-green-800';
            const badgeText = data.status === 'skipped' ? i18n[currentLang].statusSkipped : i18n[currentLang].statusSuccess;

            statusBadge.innerHTML = `<span class="px-2 py-1 ${badgeClass} rounded text-xs border">${badgeText}</span>`;
            
            if (data.status === 'skipped') {
                statusText.innerHTML = `<span class="text-yellow-400/80">${i18n[currentLang].msgSkipped}</span>`;
            } else {
                statusText.innerHTML = `
                    <span>${formatBytes(data.originalSize)} ➔ <span class="text-text">${formatBytes(data.optimizedSize)}</span></span>
                    <span class="text-accent font-semibold">-${data.ratio}%</span>
                `;
            }

            // サムネイルの表示をobject-containに変更し、画像全体の視認性を確保
            thumbContainer.innerHTML = `<img src="${data.preview}" class="w-full h-full object-contain checkered-bg" alt="preview">`;
            thumbContainer.classList.add('thumbnail-btn');
            
            thumbContainer.onclick = () => openModal(data);
        } 
        else if (data.status === 'error') {
            statusBadge.innerHTML = `<span class="px-2 py-1 bg-red-900/50 text-red-400 rounded text-xs border border-red-800">${i18n[currentLang].statusError}</span>`;
            statusText.innerHTML = `<span class="text-red-400">${data.message}</span>`;
            thumbContainer.innerHTML = `<span class="text-xs text-red-400">×</span>`;
        }
    }

    function updateProgress(current, total) {
        progressText.textContent = `${current} / ${total}`;
        const percent = total === 0 ? 0 : Math.round((current / total) * 100);
        progressBar.style.width = `${percent}%`;
    }

    function downloadBlob(blob, filename) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 500);
    }

    async function downloadZip(zip) {
        const content = await zip.generateAsync({ type: 'blob' });
        const now = new Date();
        const yyyy = now.getFullYear();
        const mm = String(now.getMonth() + 1).padStart(2, '0');
        const dd = String(now.getDate()).padStart(2, '0');
        const hh = String(now.getHours()).padStart(2, '0');
        const min = String(now.getMinutes()).padStart(2, '0');
        const ss = String(now.getSeconds()).padStart(2, '0');
        const filename = `optimized_${yyyy}${mm}${dd}_${hh}${min}${ss}.zip`;
        downloadBlob(content, filename);
    }

    function formatBytes(bytes, decimals = 2) {
        if (!+bytes) return '0 Bytes';
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
    }

    // Modal Control
    function openModal(data) {
        modalTitle.textContent = data.fileName;
        modalOrigImg.src = data.originalUrl;
        modalOptImg.src = data.optimizedUrl;
        modalOrigSize.textContent = formatBytes(data.originalSize);

        if (data.isSkipped) {
            // 三項演算子のバグを修正し、スキップ時でも大きくなった試行サイズを表示して比較可能にする
            modalOptSize.textContent = `${formatBytes(data.encodedSize)} (${currentLang === 'en' ? 'Increased' : 'サイズ増加'})`;
            modalSubtitle.textContent = i18n[currentLang].modalSkippedMsg;
            modalSubtitle.classList.remove('hidden');
        } else {
            modalOptSize.textContent = formatBytes(data.optimizedSize);
            modalSubtitle.classList.add('hidden');
        }

        modal.classList.remove('hidden');
        setTimeout(() => {
            modal.classList.remove('opacity-0');
        }, 10);
    }

    function closeModal() {
        modal.classList.add('opacity-0');
        setTimeout(() => {
            modal.classList.add('hidden');
            modalOrigImg.src = '';
            modalOptImg.src = '';
        }, 300);
    }

    modalClose.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });
});