/// <reference types="vite/client" />

declare module "three" {
  const THREE: any
  export = THREE
}

declare module "three/examples/jsm/environments/RoomEnvironment.js" {
  export class RoomEnvironment {
    constructor(renderer?: any)
  }
}

declare module "three/examples/jsm/loaders/GLTFLoader.js" {
  export class GLTFLoader {
    setDRACOLoader(loader: any): this
    load(
      url: string,
      onLoad: (gltf: any) => void,
      onProgress?: (event: ProgressEvent) => void,
      onError?: (error: unknown) => void
    ): void
  }
}

declare module "three/examples/jsm/loaders/DRACOLoader.js" {
  export class DRACOLoader {
    setDecoderPath(path: string): this
    setDecoderConfig(config: Record<string, unknown>): this
    preload(): this
    dispose(): void
  }
}
