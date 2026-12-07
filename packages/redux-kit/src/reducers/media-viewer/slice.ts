import { createSlice } from '@reduxjs/toolkit';

import type {
  ConfigMediaViewersAction,
  MediaViewerSliceRootState,
  MediaViewerStateType,
  OpenMediaViewerAction,
  OpenMediaViewersAction,
  SetMediaViewerIndexAction,
} from './types';

const initialState: MediaViewerStateType = {
  mediaViewer: {
    isOpen: false,
    media: null,
  },
  mediaViewers: {
    isOpen: false,
    currentIndex: -1,
    medias: [],
  },
};

export const mediaViewerSlice = createSlice({
  name: 'mediaViewer',
  initialState,
  reducers: {
    cleanState: () => ({
      mediaViewer: { isOpen: false, media: null },
      mediaViewers: { isOpen: false, currentIndex: -1, medias: [] },
    }),
    openMediaViewer: (state, { payload }: OpenMediaViewerAction) => {
      state.mediaViewer.isOpen = true;
      state.mediaViewer.media = payload;
    },
    closeMediaViewer: (state) => {
      state.mediaViewer.isOpen = false;
    },
    openMediaViewers: (state, { payload: { currentIndex } }: OpenMediaViewersAction) => {
      state.mediaViewers.isOpen = true;
      state.mediaViewers.currentIndex = currentIndex;
    },
    closeMediaViewers: (state) => {
      state.mediaViewers.isOpen = false;
    },
    configMediaViewers: (state, { payload: { medias } }: ConfigMediaViewersAction) => {
      state.mediaViewers.currentIndex = medias.length > 0 ? 0 : -1;
      state.mediaViewers.medias = medias;
    },
    setMediaViewerIndex: (state, { payload }: SetMediaViewerIndexAction) => {
      if (payload < 0 || payload >= state.mediaViewers.medias.length) return;
      state.mediaViewers.currentIndex = payload;
    },
  },
});

export const { reducer: reducerMediaViewer, actions: actionsMediaViewer } = mediaViewerSlice;

export const selectMediaViewerState = (state: MediaViewerSliceRootState): MediaViewerStateType =>
  state.mediaViewer ?? initialState;

export default reducerMediaViewer;
