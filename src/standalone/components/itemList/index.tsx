import * as React from "react";
import { PlayBtn } from "../playBtn";
import { embyTools } from "../../model";

export interface ItemListProps {
  itemList: Array<any>; //todo
  onItemClick: (item: any) => void;
  onLoadMore: () => void;
  hasMore: boolean;
}

export class ItemList extends React.Component<ItemListProps> {
  componentDidMount(): void {
      
  }
  onItemClick = (item) => this.props.onItemClick(item);
  render() {
    const { itemList, onLoadMore, hasMore } = this.props;
    const emby = embyTools.getCurrent();
    return (
      <div>
        <ul className={`flex flex-wrap row-auto`}>
          {itemList.map((item) => (
            <li
              className={`flex flex-col items-center cursor-pointer p-5`}
              key={JSON.stringify(item)}
              data-json={JSON.stringify(item)}
            >
              {/* TODO replace with itemDetail */}
              <div
                className={`w-40 rounded-lg relative overflow-hidden flex flex-col items-center`}
              >
                <PlayBtn
                  className={`${item.IsFolder || item.Type === "Folder" || item.Type === "BoxSet" ? "hidden" : "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"}`}
                  item={item}
                />
                <img
                  onClick={() => this.onItemClick(item)}
                  className={`h-48`}
                  src={`${emby.host}/Items/${item.id}/Images/Primary`}
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = `${emby.host}/Items/${item.id}/Images/Thumb`;
                  }}
                  alt=""
                />
                <span onClick={() => this.onItemClick(item)}>{item.name}</span>
                {item.UserData?.PlaybackPositionTicks > 0 && item.RunTimeTicks > 0 && (
                  <div className="w-full h-1 bg-gray-400" aria-label="Playback progress">
                    <div className="h-1 bg-blue-500" style={{ width: `${Math.min(100, (item.UserData.PlaybackPositionTicks / item.RunTimeTicks) * 100)}%` }} />
                  </div>
                )}
              </div>
            </li>
          ))}
          {/* loadmore element todo use intersectObserver */}
          {hasMore && <button onClick={this.props.onLoadMore}>LoadMore</button>}
        </ul>

        {this.props.children}
      </div>
    );
  }
}
