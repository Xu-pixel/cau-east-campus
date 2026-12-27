import {chromium} from 'playwright-core';

export function launchBrowser({mesa=false}={}) {
  const windows = process.platform === 'win32';
  if(mesa&&(process.platform!=='linux'||!process.env.DISPLAY))throw Error('Mesa benchmarks require an X11 display on Linux');
  const graphics=mesa?['--ozone-platform=x11','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist']:
    process.env.CAU_CI?['--enable-unsafe-swiftshader','--use-angle=swiftshader']:windows?['--use-angle=d3d11']:[];
  return chromium.launch({
    channel:process.env.BROWSER_CHANNEL || (windows ? 'msedge' : 'chrome'),
    headless:!mesa,
    env:mesa?{...process.env,LIBGL_ALWAYS_SOFTWARE:'true',GALLIUM_DRIVER:'llvmpipe'}:undefined,
    args:[...graphics,'--force-high-performance-gpu','--disable-background-timer-throttling','--disable-background-networking']
  });
}
