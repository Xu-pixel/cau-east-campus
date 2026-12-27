/// <reference types="vite/client" />
// The campus Vite plugin imports WGSL as shader source, not an asset URL.
declare module '*.wgsl' {
  const source: string
  export default source
}

declare module '*.hdr' {
  const url: string
  export default url
}

declare module "*.bin" {
  const url: string
  export default url
}
