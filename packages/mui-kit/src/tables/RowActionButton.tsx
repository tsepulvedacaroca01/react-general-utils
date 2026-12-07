'use client';

import ArchiveOutlinedIcon from '@mui/icons-material/ArchiveOutlined';
import AssignmentReturnOutlinedIcon from '@mui/icons-material/AssignmentReturnOutlined';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
import BookmarkAddOutlinedIcon from '@mui/icons-material/BookmarkAddOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import DoneAllOutlinedIcon from '@mui/icons-material/DoneAllOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import LaunchOutlinedIcon from '@mui/icons-material/LaunchOutlined';
import ListAltOutlinedIcon from '@mui/icons-material/ListAltOutlined';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import PaidOutlinedIcon from '@mui/icons-material/PaidOutlined';
import PictureAsPdfOutlinedIcon from '@mui/icons-material/PictureAsPdfOutlined';
import PlaylistAddCheckOutlinedIcon from '@mui/icons-material/PlaylistAddCheckOutlined';
import PlaylistAddOutlinedIcon from '@mui/icons-material/PlaylistAddOutlined';
import PublishOutlinedIcon from '@mui/icons-material/PublishOutlined';
import ReplayOutlinedIcon from '@mui/icons-material/ReplayOutlined';
import StarBorderOutlinedIcon from '@mui/icons-material/StarBorderOutlined';
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined';
import SyncOutlinedIcon from '@mui/icons-material/SyncOutlined';
import UnarchiveOutlinedIcon from '@mui/icons-material/UnarchiveOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import React from 'react';

import Tooltip from '../tooltips/Tooltip';

/** Secciones ordenadas del menú «Más acciones» separadas por divisores. */
export const ROW_ACTION_GROUPS = ['ver', 'gestionar', 'documentos', 'eliminar'] as const;

export type RowActionGroup = (typeof ROW_ACTION_GROUPS)[number];

/** Catálogo estándar de acciones de fila: ícono, color, etiqueta breve de menú y sección. */
export const ROW_ACTIONS = {
  quickView: { icon: VisibilityOutlinedIcon, color: 'default' as const, menuLabel: 'Vista rápida', group: 'ver' as const },
  open: { icon: OpenInNewIcon, color: 'primary' as const, menuLabel: 'Ver detalle', group: 'ver' as const },
  external: { icon: LaunchOutlinedIcon, color: 'primary' as const, menuLabel: 'Abrir en otra pestaña', group: 'ver' as const },
  aiChat: { icon: AutoAwesomeIcon, color: 'primary' as const, menuLabel: 'Asistente IA', group: 'ver' as const },
  history: { icon: HistoryOutlinedIcon, color: 'default' as const, menuLabel: 'Ver historial', group: 'ver' as const },
  items: { icon: Inventory2OutlinedIcon, color: 'default' as const, menuLabel: 'Ver elementos', group: 'ver' as const },
  records: { icon: ListAltOutlinedIcon, color: 'default' as const, menuLabel: 'Ver registros', group: 'ver' as const },
  compare: { icon: CompareArrowsIcon, color: 'default' as const, menuLabel: 'Comparar', group: 'ver' as const },
  edit: { icon: EditOutlinedIcon, color: 'default' as const, menuLabel: 'Editar', group: 'gestionar' as const },
  duplicate: { icon: ContentCopyOutlinedIcon, color: 'default' as const, menuLabel: 'Duplicar', group: 'gestionar' as const },
  markRead: { icon: DoneAllOutlinedIcon, color: 'default' as const, menuLabel: 'Marcar como leído', group: 'gestionar' as const },
  bookmark: { icon: BookmarkAddOutlinedIcon, color: 'primary' as const, menuLabel: 'Guardar en destacados', group: 'gestionar' as const },
  markReturned: { icon: AssignmentReturnOutlinedIcon, color: 'default' as const, menuLabel: 'Marcar como devuelto', group: 'gestionar' as const },
  markSettled: { icon: PaidOutlinedIcon, color: 'default' as const, menuLabel: 'Marcar como liquidado', group: 'gestionar' as const },
  markPrimary: { icon: StarBorderOutlinedIcon, color: 'primary' as const, menuLabel: 'Hacer principal', group: 'gestionar' as const },
  follow: { icon: PlaylistAddOutlinedIcon, color: 'default' as const, menuLabel: 'Seguir elemento', group: 'gestionar' as const },
  unfollow: { icon: PlaylistAddCheckOutlinedIcon, color: 'success' as const, menuLabel: 'Dejar de seguir', group: 'gestionar' as const },
  sync: { icon: SyncOutlinedIcon, color: 'default' as const, menuLabel: 'Sincronizar', group: 'gestionar' as const },
  retry: { icon: ReplayOutlinedIcon, color: 'warning' as const, menuLabel: 'Reintentar', group: 'gestionar' as const },
  help: { icon: SupportAgentOutlinedIcon, color: 'primary' as const, menuLabel: 'Pedir ayuda', group: 'gestionar' as const },
  enable: { icon: CheckCircleOutlinedIcon, color: 'success' as const, menuLabel: 'Habilitar', group: 'gestionar' as const },
  disable: { icon: BlockOutlinedIcon, color: 'warning' as const, menuLabel: 'Deshabilitar', group: 'gestionar' as const },
  publish: { icon: PublishOutlinedIcon, color: 'success' as const, menuLabel: 'Publicar', group: 'gestionar' as const },
  archive: { icon: ArchiveOutlinedIcon, color: 'default' as const, menuLabel: 'Archivar', group: 'gestionar' as const },
  unarchive: { icon: UnarchiveOutlinedIcon, color: 'default' as const, menuLabel: 'Desarchivar', group: 'gestionar' as const },
  pdf: { icon: PictureAsPdfOutlinedIcon, color: 'error' as const, menuLabel: 'Previsualizar PDF', group: 'documentos' as const },
  document: { icon: DescriptionOutlinedIcon, color: 'default' as const, menuLabel: 'Ver documento', group: 'documentos' as const },
  download: { icon: FileDownloadOutlinedIcon, color: 'default' as const, menuLabel: 'Descargar', group: 'documentos' as const },
  delete: { icon: DeleteOutlineIcon, color: 'error' as const, menuLabel: 'Eliminar', group: 'eliminar' as const },
  more: { icon: MoreVertIcon, color: 'default' as const, menuLabel: 'Más acciones', group: 'ver' as const },
};

export type RowActionType = keyof typeof ROW_ACTIONS;

export type RowActionButtonProps = {
  action: RowActionType;
  /** Etiqueta accesible y tooltip específica de esta fila. */
  label: string;
  href?: string;
  /** Componente de enlace inyectado (p. ej. `next/link`); por defecto usa `'a'`. */
  LinkComponent?: React.ElementType;
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  disabled?: boolean;
  disabledReason?: string;
  loading?: boolean;
  newTab?: boolean;
};

/** Botón de acción por ícono con tooltip accesible y soporte opcional de enlace o carga. */
function RowActionButton({
  action,
  label,
  href,
  LinkComponent = 'a',
  onClick,
  disabled = false,
  disabledReason,
  loading = false,
  newTab = action === 'external',
}: RowActionButtonProps) {
  const { icon: ActionIcon, color } = ROW_ACTIONS[action];
  const linkProps = href
    ? {
        component: LinkComponent,
        href,
        ...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {}),
      }
    : {};

  return (
    <Tooltip title={disabled && disabledReason ? disabledReason : label} arrow>
      <span>
        <IconButton
          size="small"
          color={color}
          disabled={disabled || loading}
          onClick={onClick}
          aria-label={label}
          {...linkProps}
        >
          {loading ? (
            <CircularProgress size={18} thickness={5} color="inherit" />
          ) : (
            <ActionIcon fontSize="small" />
          )}
        </IconButton>
      </span>
    </Tooltip>
  );
}

export default RowActionButton;
