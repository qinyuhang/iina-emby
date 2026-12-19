import { ServerConfig } from "./standalone/app";
import EmbyConnector from "emby-api-ts";

export function makeHost(userInput: Omit<ServerConfig, "serverId">) {
  return `${userInput.https ? "https" : "http"}://${userInput.domain
    .replace(/^http(s)?:\/\//, "")
    .replace(/\:\d+$/, "")}:${userInput.port}`;
}

export { showToast } from "./standalone/components/toast";
export { showModal } from "./standalone/components/modal";
export { showLoading, hideLoading } from "./standalone/components/loading";

export function initEmbyConnectFromUserInput(
  userInput: Omit<ServerConfig, "serverId">
) {
  if (userInput.userId && userInput.token) {
    return new EmbyConnector(`${makeHost(userInput)}`, userInput.token);
  }
  return new EmbyConnector(`${makeHost(userInput)}`);
}


export function simpleThrottle<fnParam>(config: {
  min: number;
  max?: number;
  fn: (val: fnParam) => any;
}) {
  let timer;
  let maxTimer;
  return function(value: fnParam) {
    if (timer) {
      clearTimeout(timer);
    }
    timer = setTimeout(() => {
      config.fn(value);
    }, config.min)
    if (config.max) {
      if (!maxTimer) {
        maxTimer = setTimeout(() => {
          config.fn(value);
          clearTimeout(maxTimer);
          maxTimer = null;
        }, config.max)
      }
    }
  }
}