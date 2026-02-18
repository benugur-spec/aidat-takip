# Aidat Takip - Windows MSI Kurulum

Bu proje Electron ile paketlenerek Windows için `.msi` kurulum dosyası üretebilir.

## Gereksinimler

- Node.js 18+
- npm

## Geliştirme Modunda Çalıştırma

```bash
npm install
npm start
```

## Windows MSI Üretme

> Not: Linux ortamında MSI üretmek için Wine ve bazı ek araçlar gerekebilir.
> En sorunsuz yöntem Windows üzerinde üretmektir.

```bash
npm install
npm run dist:msi
```

Oluşan kurulum dosyası:

- `dist/AidatTakip-1.0.0-Setup.msi`

## Portable EXE (Opsiyonel)

```bash
npm run dist:portable
```
