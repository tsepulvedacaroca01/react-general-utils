import DescriptionIcon from '@mui/icons-material/Description';
import ImageIcon from '@mui/icons-material/Image';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import TableChartIcon from '@mui/icons-material/TableChart';
import TextSnippetIcon from '@mui/icons-material/TextSnippet';
import type React from 'react';

export type ViewerKind = 'pdf' | 'docx' | 'excel' | 'image' | 'text';

/** Nombre en español, ícono y color de tema asociado a cada tipo de visor. */
export const VIEWER_KIND_META: Record<
  ViewerKind,
  {
    label: string;
    Icon: React.ElementType;
    color: 'error' | 'primary' | 'success' | 'info' | 'secondary';
  }
> = {
  pdf: { label: 'PDF', Icon: PictureAsPdfIcon, color: 'error' },
  docx: { label: 'documento Word', Icon: DescriptionIcon, color: 'primary' },
  excel: { label: 'planilla Excel', Icon: TableChartIcon, color: 'success' },
  image: { label: 'imagen', Icon: ImageIcon, color: 'info' },
  text: { label: 'archivo de texto', Icon: TextSnippetIcon, color: 'secondary' },
};
