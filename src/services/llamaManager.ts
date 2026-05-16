import * as FileSystem from 'expo-file-system';
import { initLlama, LlamaContext } from 'llama.rn';

const MODEL_URL = 'https://huggingface.co/lmstudio-community/gemma-2-2b-it-GGUF/resolve/main/gemma-2-2b-it-Q4_K_M.gguf';
const MODEL_FILENAME = 'gemma-2-2b-it-Q4_K_M.gguf';
const MODEL_PATH = `${FileSystem.documentDirectory}${MODEL_FILENAME}`;

class LlamaManager {
  private static instance: LlamaManager;
  private context: LlamaContext | null = null;
  public isDownloading = false;
  public downloadProgress = 0;

  private constructor() {}

  public static getInstance(): LlamaManager {
    if (!LlamaManager.instance) {
      LlamaManager.instance = new LlamaManager();
    }
    return LlamaManager.instance;
  }

  public async loadModel(onProgress?: (progress: number) => void): Promise<LlamaContext> {
    if (this.context) {
      return this.context;
    }

    const modelInfo = await FileSystem.getInfoAsync(MODEL_PATH);

    if (!modelInfo.exists) {
      console.log('Model not found locally, downloading...');
      this.isDownloading = true;

      const downloadResumable = FileSystem.createDownloadResumable(
        MODEL_URL,
        MODEL_PATH,
        {},
        (downloadProgress) => {
          const progress = downloadProgress.totalBytesWritten / downloadProgress.totalBytesExpectedToWrite;
          this.downloadProgress = progress;
          if (onProgress) onProgress(progress);
        }
      );

      try {
        await downloadResumable.downloadAsync();
        console.log('Download complete');
      } catch (e) {
        console.error('Failed to download model', e);
        this.isDownloading = false;
        throw e;
      }
      this.isDownloading = false;
    } else {
      console.log('Model found locally at', MODEL_PATH);
    }

    console.log('Initializing llama.rn context...');
    try {
        this.context = await initLlama({
            model: MODEL_PATH,
            use_mlock: true,
            n_ctx: 2048,
            n_batch: 512,
        });
        console.log('Llama context initialized');
    } catch (e) {
        console.error('Failed to initialize Llama context', e);
        throw e;
    }

    return this.context;
  }

  public getContext(): LlamaContext {
    if (!this.context) {
      throw new Error('Llama context not loaded. Call loadModel first.');
    }
    return this.context;
  }
}

export default LlamaManager.getInstance();
