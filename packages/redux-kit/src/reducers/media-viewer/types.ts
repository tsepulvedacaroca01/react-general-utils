import type { PayloadAction } from '@reduxjs/toolkit';

export type MediaImageProps = {
  alt?: string;
  width?: number | string;
  height?: number | string;
  loading?: 'eager' | 'lazy';
  decoding?: 'async' | 'auto' | 'sync';
  className?: string;
  [key: string]: unknown;
};

export type MediaType = {
  src: string;
  alt?: string;
  title?: string;
  fileType?: string;
  imageProps?: MediaImageProps;
};

export type MediaViewerStateType = {
  mediaViewer: {
    media: MediaType | null;
    isOpen: boolean;
  };
  mediaViewers: {
    isOpen: boolean;
    currentIndex: number;
    medias: MediaType[];
  };
};

export type MediaViewerSliceRootState = {
  mediaViewer?: MediaViewerStateType;
};

export type OpenMediaViewerAction = PayloadAction<MediaType>;
export type OpenMediaViewersAction = PayloadAction<{ currentIndex: number }>;
export type ConfigMediaViewersAction = PayloadAction<{ medias: MediaType[] }>;
export type SetMediaViewerIndexAction = PayloadAction<number>;
