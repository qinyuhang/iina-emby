/// <reference path="../node_modules/iina-plugin-definition/iina/index.d.ts" />
/**
 * entry file
 * @author: qinyuhangxiaoxiang@gmail.com
 */
const {
  core,
  console: IINAConsole,
  event: IINAEvent,
  mpv,
  http,
  menu,
  overlay,
  preferences,
  standaloneWindow,
} = iina;
import {
  PrefEnum,
  EMBYMessageData,
  EventNameNum,
  MessageName,
} from "./constants";
import { Guid } from "guid-factory";

const item = menu.item("emby");

const homeFilePath = "dist/standalone/index.html";

const embyStatus = {
  currentPlayURL: "",
  resumeAtSeconds: 0,
  naturalEOF: false,
  queuedSession: null as null | {
    url: string;
    itemId: string;
    serverId: string;
    userId: string;
    itemName: string;
    position: number;
    id: string;
  },
  activeSession: null as null | {
    url: string;
    itemId: string;
    serverId: string;
    userId: string;
    itemName: string;
    position: number;
    id: string;
  },
};

standaloneWindow.loadFile(homeFilePath);
standaloneWindow.setProperty({ title: "IINA-EMBY" });

// TODO 这个定义不准
// IINAConsole.log(
//   'iina',
//   `${prefPrefix}.auto-open`,
//   preferences.get(`${prefPrefix}.auto-open`)
// )

// Show Emby Home
menu.addItem(
  menu.item("Show Emby Home", () => {
    standaloneWindow.open();
  })
);

// register event listener to communicate with webview
standaloneWindow.onMessage(MessageName, (data: EMBYMessageData) => {
  // @ts-ignore
  IINAConsole.log("emby message", data);
  switch (data.event) {
    case "login":
      break;
    case EventNameNum.Load:
      console.log("global get window-load");
      const serverList = preferences.get(PrefEnum.ServerList) || [];
      const deviceId = preferences.get(PrefEnum.DeviceId) || Guid.newGuid();
      preferences.set(PrefEnum.DeviceId, deviceId);
      standaloneWindow.postMessage(MessageName, {
        event: EventNameNum.Init,
        data: {
          serverList,
          deviceId,
        },
      });
      break;
    case EventNameNum.Play:
      core.open(data.data.url);
      embyStatus.naturalEOF = false;
      embyStatus.queuedSession = {
        url: data.data.url,
        itemId: data.data.itemId,
        serverId: data.data.serverId,
        userId: data.data.userId,
        itemName: data.data.itemName,
        position: 0,
        id: `${Date.now()}`,
      };
      embyStatus.resumeAtSeconds = Math.max(
        0,
        Number(data.data.startAtTicks || 0) / 10000000
      );
      break;
    case EventNameNum.Set:
      preferences.set(data.data.key, data.data.value);
      preferences.sync();
      break;
    case EventNameNum.Get:
      const value = preferences.get(data.data.key);
      standaloneWindow.postMessage(MessageName, {
        event: EventNameNum.Get,
        data: {
          key: data.data.key,
          value,
        },
      });
      break;
  }
});

const isPrefAutoOpen = preferences.get(PrefEnum.AutoOpen);
if (isPrefAutoOpen) {
  standaloneWindow.open();
}
IINAEvent.on("iina.file-loaded", (url) => {
  const queued = embyStatus.queuedSession;
  if (!queued || queued.url !== url) return;
  embyStatus.currentPlayURL = url;
  embyStatus.activeSession = queued;
  embyStatus.queuedSession = null;
  standaloneWindow.postMessage(MessageName, {
    event: "playback-start",
    data: embyStatus.activeSession,
  });
  if (embyStatus.resumeAtSeconds > 0) {
    core.seek(embyStatus.resumeAtSeconds, true);
    embyStatus.resumeAtSeconds = 0;
  }
});
IINAEvent.on("mpv.time-pos.changed", (time: number) => {
  if (
    embyStatus.activeSession &&
    embyStatus.currentPlayURL === embyStatus.activeSession.url
  ) {
    embyStatus.activeSession.position = time;
    standaloneWindow.postMessage(MessageName, {
      event: EventNameNum.TimePos,
      data: { time, session: embyStatus.activeSession },
    });
  }
});
IINAEvent.on("mpv.eof-reached.changed", (reached: boolean) => {
  embyStatus.naturalEOF = reached === true;
});
IINAEvent.on("mpv.end-file", (endFile: any) => {
  const session = embyStatus.activeSession;
  if (!session) return;
  const naturalEOF = embyStatus.naturalEOF;
  embyStatus.naturalEOF = false;
  embyStatus.currentPlayURL = "";
  standaloneWindow.postMessage(MessageName, {
    event: "playback-stop",
    data: {
      ...session,
      reason: naturalEOF ? "eof" : "stopped",
      failed: endFile?.reason === "error",
    },
  });
  if (naturalEOF) {
    standaloneWindow.postMessage(MessageName, {
      event: "natural-eof",
      data: session,
    });
  }
  embyStatus.activeSession = null;
});
