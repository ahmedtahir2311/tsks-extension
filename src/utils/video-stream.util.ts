/**
 * Utility to create a MediaSource for streaming video from blob
 * Similar to how bubble.html/bubble.js handles camera feed
 */

export const createVideoStream = async (blobUrl: string): Promise<string> => {
  // Fetch the video blob
  const response = await fetch(blobUrl);
  const blob = await response.blob();
  
  // Check if MediaSource is supported
  if (!window.MediaSource || !MediaSource.isTypeSupported('video/webm;codecs=vp8')) {
    console.warn('MediaSource not supported, falling back to direct URL');
    return blobUrl;
  }

  // Create MediaSource
  const mediaSource = new MediaSource();
  
  return new Promise((resolve, reject) => {
    mediaSource.addEventListener('sourceopen', async () => {
      try {
        // Create source buffer for webm codec
        const sourceBuffer = mediaSource.addSourceBuffer('video/webm;codecs=vp8');
        
        // Create a new blob URL that points to the MediaSource
        const streamUrl = URL.createObjectURL(blob);
        
        // Load the blob data
        const arrayBuffer = await blob.arrayBuffer();
        
        // Append data to source buffer
        if (sourceBuffer.updating) {
          await new Promise(resolve => {
            sourceBuffer.addEventListener('updateend', resolve, { once: true });
          });
        }
        
        sourceBuffer.appendBuffer(arrayBuffer);
        
        sourceBuffer.addEventListener('updateend', () => {
          if (sourceBuffer.buffered.length > 0 && mediaSource.readyState === 'open') {
            mediaSource.endOfStream();
          }
          
          // Return the object URL for the blob
          // The actual streaming will happen when the video element loads
          resolve(streamUrl);
        }, { once: true });
        
      } catch (error) {
        console.error('Error creating video stream:', error);
        reject(error);
      }
    });
    
    mediaSource.addEventListener('error', (error) => {
      console.error('MediaSource error:', error);
      reject(error);
    });
    
    // Create object URL for MediaSource
    const mediaSourceUrl = URL.createObjectURL(mediaSource);
    resolve(mediaSourceUrl);
  });
};

/**
 * Simplified approach: Create object URL from blob chunks
 * This is more reliable than MediaSource for pre-recorded videos
 */
export const createStreamUrlFromChunks = async (chunks: string[]): Promise<string> => {
  try {
    // Decode chunks to binary
    const binaryParts = chunks.map((chunk) => {
      const base64 = chunk.split(',')[1];
      const binary = atob(base64);
      const len = binary.length;
      const bytes = new Uint8Array(len);
      for (let j = 0; j < len; j++) {
        bytes[j] = binary.charCodeAt(j);
      }
      return bytes;
    });

    // Merge chunks
    const totalLength = binaryParts.reduce((acc, arr) => acc + arr.length, 0);
    const merged = new Uint8Array(totalLength);
    let offset = 0;
    for (const bytes of binaryParts) {
      merged.set(bytes, offset);
      offset += bytes.length;
    }

    // Create blob and object URL
    const blob = new Blob([merged], { type: 'video/webm' });
    const blobUrl = URL.createObjectURL(blob);
    
    return blobUrl;
  } catch (error) {
    console.error('Error creating stream URL from chunks:', error);
    throw error;
  }
};

