# Easy PNG Optimizer / お手軽PNGオプティマイザー

A secure, browser-based PNG optimization tool that runs entirely locally to protect your data privacy.
サーバー通信を一切行わず、ブラウザ側で安全にPNG画像を軽量化できるローカル完結型のPNG最適化ツールです。

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=flat-square&logo=opensourceinitiative&logoColor=white)](LICENSE)
![HTML5](https://img.shields.io/badge/HTML5-%23E34F26.svg?style=flat-square&logo=html5&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-%2338B2AC.svg?style=flat-square&logo=tailwind-css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-%23F7DF1E.svg?style=flat-square&logo=javascript&logoColor=black)
![Vercel](https://img.shields.io/badge/Vercel-%23000000.svg?style=flat-square&logo=vercel&logoColor=white)

[日本語](#日本語) | [English](#english)

---

## 日本語

### 1. 概要
「お手軽PNGオプティマイザー」は、安全かつ手軽にPNG画像のファイルサイズを削減するためのWebアプリケーションです。画像処理はすべてブラウザ内で完結するため、外部サーバーへの画像データの送信は一切発生しません。情報漏洩や元のファイルが意図せず上書きされるリスクを完全に排除した設計となっています。

### 2. 主な機能
* **2つの圧縮モード**: 
  * **画質優先（ロスレス圧縮）**: 色数を維持したままメタデータの最適化を行います。
  * **サイズ優先（256色減色）**: 画質を考慮しつつ色数を制限し、ファイルサイズを極限まで削減します。
* **Before/After 比較モーダル**: 処理結果のサムネイルをクリックすることで、元画像と最適化後の画像をPC（左右並び）およびスマートフォン（上下並び）の画面に合わせて美しく並べ、視覚的に画質を比較できます。
* **スマート一括ダウンロード**: 単一ファイル処理時は最適化されたPNGを自動ダウンロードし、複数ファイル処理時はブラウザのポップアップブロックを回避するため、自動的に1つのZIPファイルにまとめてダウンロードします。
* **日英対応**: ボタン一つでUIの表示言語を日本語と英語で切り替えることができます。選択された言語はブラウザに保持されます。

### 3. 安全設計と最適化の仕組み
* **完全ローカル処理**: 画像のデコードおよびエンコードはJavaScript（UPNG.js / pako）を用いてローカル環境でのみ実行されます。
* **厳格なファイル検証**: 拡張子の確認だけでなく、ファイル読み込み時に先頭8バイトのシグネチャ（マジックバイト）を検証し、本物のPNGファイルであるかを確認します。
* **ファイルサイズ増加時の自動スキップ**: 最適化を試みた結果、元のファイルサイズよりも大きくなってしまった場合は、自動的に処理をスキップし、元のファイルをそのままダウンロード対象として維持します。
* **XSS防御**: 投入されたファイル名によるHTML注入（XSS）を防ぐため、UIへのファイル名出力は安全にエスケープして処理されます。

### 4. 利用上の注意
* **定期的な結果クリアの推奨**: 本アプリケーションは完全なローカル処理を行う特性上、処理した画像のプレビューデータをブラウザのメモリ上に保持します。大量のファイルを連続して処理すると動作が遅くなる可能性があるため、定期的に「結果をクリア（Clear Results）」ボタンを押してメモリを解放してください。
* **アニメーションPNG（APNG）非対応**: 静止画のPNGファイル専用です。アニメーションPNGが投入された場合は、エラーとして処理を安全にスキップします。

### 5. ライセンス
本プロジェクトはMITライセンスのもとで公開されています。
著作権表示および各サードパーティライセンスの詳細については、`NOTICE.md` をご確認ください。

---

## English

### 1. Overview
Easy PNG Optimizer is a secure, web-based PNG compression application designed to safely and easily reduce file sizes. Since all image processing is performed entirely within the browser, no image data is ever transmitted to external servers. This design completely eliminates the risks of data leaks or unintended overwriting of original files.

### 2. Key Features
* **Dual Compression Modes**:
  * **Quality Priority (Lossless)**: Optimizes metadata while fully preserving the original color depth.
  * **Size Priority (256 Colors)**: Limits the color palette to drastically minimize file size while maintaining visual quality.
* **Before/After Comparison Modal**: Clicking on a result thumbnail opens a responsive modal that cleanly aligns the original and optimized images—side-by-side on desktop and stacked vertically on mobile—for direct visual inspection.
* **Smart Batch Downloading**: Automatically downloads a single optimized PNG or aggregates multiple processed images into a single ZIP file to circumvent browser popup blockers.
* **English/Japanese Support**: Switch the entire UI between English and Japanese with a single click. Your preferred language setting is saved locally in the browser.

### 3. Security & Optimization Mechanism
* **100% Local Processing**: Image decoding and encoding are executed exclusively in the local environment using JavaScript libraries (UPNG.js and pako).
* **Strict File Validation**: In addition to extension checks, the application verifies the first 8 bytes (magic bytes) of the file data upon reading to guarantee that it is a valid PNG.
* **Automatic Size-Increase Skip**: If the optimized file size exceeds the original file size, the tool automatically skips the optimization data and retains the original file for download.
* **XSS Protection**: File names are safely sanitized before being rendered to prevent HTML injection or Cross-Site Scripting (XSS) vulnerabilities.

### 4. Important Notes
* **Periodic Memory Cleanup Recommended**: Due to the nature of local browser processing, the application holds image preview data in the browser's memory. Processing a vast number of files consecutively may degrade performance. Please use the "Clear Results" button periodically to release memory.
* **No Animated PNG (APNG) Support**: This tool is strictly for static PNG files. If an Animated PNG is detected, the application will safely skip the process and label it as an error.

### 5. License
This project is licensed under the MIT License.
For full copyright notices and third-party open-source software disclosures, please refer to `NOTICE.md`.