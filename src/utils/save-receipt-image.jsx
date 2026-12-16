import { Platform } from 'react-native';
import { notify } from '@/utils/notify';

/**
 * Saves the receipt view as a PNG.
 * Web: downloads/shares the PNG via html2canvas.
 * Native: captures the view and saves it to the photo library.
 * @param {{ current: any }} captureRef ref attached to the view to capture
 */
export async function saveReceiptImage(captureRef) {
  const fileName = `receipt-${Date.now()}.png`;

  try {
    if (Platform.OS === 'web') {
      const html2canvas = (await import('html2canvas')).default;
      const node = captureRef.current;
      if (!node) throw new Error('Receipt view is not mounted');

      const canvas = await html2canvas(node, { backgroundColor: null, scale: 2 });
      const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'));
      const file = new File([blob], fileName, { type: 'image/png' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Bill receipt' });
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
      return;
    }

    const MediaLibrary = await import('expo-media-library');
    const { captureRef: captureNativeRef } = await import('react-native-view-shot');

    const { status } = await MediaLibrary.requestPermissionsAsync(true);
    if (status !== 'granted') {
      notify('Permission needed', 'Allow photo access to save the receipt.');
      return;
    }
    const uri = await captureNativeRef(captureRef, { format: 'png', quality: 1, result: 'tmpfile' });
    await MediaLibrary.saveToLibraryAsync(uri);
    notify('Receipt saved', 'You can find it in your Photos.');
  } catch (err) {
    if (err?.name !== 'AbortError') {
      console.error(err);
      notify('Could not save receipt', 'Try again in a moment.');
    }
  }
}
