import * as React from "react";
import { embyTools } from "../../model";
import { SheetChildrenProps } from "../../components/sheet";
import { SheetTitle } from "../../components/sheetTitle";
import { PlayBtn } from "../../components/playBtn";
import { hideLoading, showLoading } from "../../../utils";
// import { UserItemDataDto } from "../../../swagger/typescript/models"

export interface ItemDetailProps extends SheetChildrenProps {
  item: any;
  onCancel: () => void;
}
export interface ItemDetailState {
  result: any;
}
export interface ItemDetailState { }
export class ItemDetail extends React.Component<
  ItemDetailProps,
  ItemDetailState
> {
  state = {
    result: null,
  };
  componentDidMount(): void {
    this.fetchDetail();
    this.fetchSubFolder();
  }
  componentWillUnmount(): void {
    hideLoading();
  }
  fetchDetail = () => {
    const emby = embyTools.getCurrent();
    this.fetchData({
      url: `/Users/${emby.userID}/Items/${this.props.item.id}`,
      params: {
        SortBy: 'IsFolder,Filename',
        SortOrder: 'Ascending',
        Fields: 'BasicSyncInfo,CanDelete,PrimaryImageAspectRatio,ProductionYear,Status,EndDate',
        ImageTypeLimit: 1,
        EnableImageTypes: 'Primary,Backdrop,Thumb',
      }
    })
    .then(_ => {
      this.setState({
        result: _.data,
      });
    })
  }
  fetchSubFolder = () => { 
    const emby = embyTools.getCurrent();
    this.fetchData({
      url: `/Users/${emby.userID}/Items/`,
      params: {
        SortBy: 'IsFolder,Filename',
        SortOrder: 'Ascending',
        Fields: 'BasicSyncInfo,CanDelete,PrimaryImageAspectRatio,ProductionYear,Status,EndDate',
        ImageTypeLimit: 1,
        EnableImageTypes: 'Primary,Backdrop,Thumb',
        ...(
          this.props.item.isFolder
            ? {
              ParentId: this.props.item.id, Limit: 50,
              StartIndex: 0,
            }
            : {}
        ),
      }
    })
  }
  fetchData = ({
    url,
    params
  }: { url: string, params: any }) => {
    showLoading({});
    const emby = embyTools.getCurrent();
    return emby
      .embyAPI({
        url,
        params
      })
      .then((_) => {
        hideLoading();
        return _;
      });
  }
  render() {
    const { item } = this.props;
    const { result } = this.state;
    const emby = embyTools.getCurrent();
    return (
      <div className="h-screen overflow-y-scroll">
        <SheetTitle
          title={""}
          onCancel={this.props.onCancel}
          cancelText="Back"
          transparentBg={true}
          noPlaceHolder={true}
        />

        <section className={`relative`}>
          <div
            className={`absolute bottom-0 left-0 p-5 w-screen bg-gradient-to-t backdrop-blur-1 from-gray-800 z-50`}
          >
            <h1 className={`text-3xl`}>
              {item.name}
              {item.isFolder ? "folder" : ""}
            </h1>
            <h2>
              Rate: {result?.communityRating ? result.communityRating : ""}
            </h2>
          </div>
          {item?.id && (
            <img
              style={{
                height: `calc(58vw)`,
              }}
              src={`${emby.host}/Items/${item.id}/Images/Backdrop/`}
              onError={(event) => {
                const image = event.currentTarget;
                if (!image.dataset.fallback) {
                  image.dataset.fallback = "primary";
                  image.src = `${emby.host}/Items/${item.id}/Images/Primary`;
                } else if (image.dataset.fallback === "primary") {
                  image.dataset.fallback = "thumb";
                  image.src = `${emby.host}/Items/${item.id}/Images/Thumb`;
                } else {
                  image.dataset.fallback = "done";
                  image.style.display = "none";
                }
              }}
              alt=""
            />
          )}
        </section>

        <section className={`p-5`}>
          {/* <div>{JSON.stringify(result)}</div> */}
          <div className="flex gap-3">
            <PlayBtn item={item} />
            {(result?.userData?.playbackPositionTicks || item?.userData?.playbackPositionTicks) > 0 && (
              <PlayBtn
                item={item}
                startAtTicks={result?.userData?.playbackPositionTicks || item?.userData?.playbackPositionTicks}
              />
            )}
          </div>
          {result?.overview && <div className={`mt-5`}>{result?.overview}</div>}
          <div>
            <ul>
              {item?.People?.map((p) => (
                <li key={JSON.stringify(p)}>{JSON.stringify(p)}</li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    );
  }
}
