import {chromium} from 'playwright-core';

export function launchBrowser() {
  const windows = process.platform === 'win32';
  return chromium.launch({
    channel:process.env.BROWSER_CHANNEL || (windows ? 'msedge' : 'chrome'),
    headless:true,
    args:[...(process.env.CAU_CI?['--enable-unsafe-swiftshader','--use-angle=swiftshader']:[]),'--force-high-performance-gpu','--disable-background-timer-throttling',
      '--disable-background-networking', ...(windows&&!process.env.CAU_CI ? ['--use-angle=d3d11'] : [])]
  });
}
