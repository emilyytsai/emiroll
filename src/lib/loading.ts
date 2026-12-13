// lets other components wait for the loading screen to finish
let finish: () => void;
export const loadingDone = new Promise<void>((resolve) => {
  finish = resolve;
});
export const finishLoading = () => finish();
