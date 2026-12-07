# `@tsepulvedacaroca01/mui-kit`

Kit de componentes UI reutilizables y agnósticos de dominio sobre **React 19 + Material UI v9**, con exportaciones granulares por subruta (sin barrel files), soporte dual ESM/CJS + `typesVersions` y modo oscuro accesible por diseño.

## Módulos principales

- **Tema y contraste (`theme/*`):** `createAppTheme`, `createCachedThemeFactory`, `createEmotionCache`, `readableColor`, `softChipColors`, `toSxColor`.
- **Modo de color (`color-mode/*`):** `ColorModeProvider`, `ColorModeToggle`, `ColorModeContext`, `colorMode`, `colorModeStore`, `colorModeTransition`.
- **Animaciones (`animation/*`):** primitivas `LazyMotion` (`m.*`) respetuosas de `prefers-reduced-motion` (`FadeIn`, `ScrollReveal`, `StaggerList`, `StaggerItem`, `StepTransition`, `ViewSwap`, `LazyMotionMax`, `motionTokens`).
- **Detalle y layout (`detail/*`, `layout/*`, `tooltips/*`, `buttons/*`):** `SectionCard`, `InfoRow`, `SectionErrorState`, `useSectionFocus`, `ReadableWidth`, `Tooltip`, `HelpHint`, `StyledIconButton`.
- **Etiquetas (`labels/*`):** `AutosaveStatusLabel`, `ClampedText`, `CodeText`, `CountUp`, `DeadlineChip`, `RelativeDate`, `RelativeDateChip`, `StatusDot`, `TruncatedText`.
- **Tarjetas y Kanban (`cards/*`):** `ContextNote`, `Metric`, `KanbanBoard`, `KanbanCard`, `DroppableColumn`, `SortableCardItem`, `CardFavoriteButton`, `CardMenuButton`.
- **Formularios Formik (`inputs/*`):** `useFormikField`, `TextField`, `TextNumberField`, `TextMaskField`, `RutField`, `Checkbox`, `MultipleCheckbox`, `RadioGroup`, `Switch`, `ColorPickerField`, `Autocomplete`, `FormErrorFocus`, `RequiredFieldsNote`, `UrlSearchField`.
- **Tablas avanzadas (`tables/*`):** `AdvancedTable`, `SortableDndTable`, `TableFilterBar`, `FilterDrawer`, `FilterDrawerSection`, `FilterChipGroup`, `FilterSwitch`, `ActiveFilterChips`, `BulkActionBar`, `TableColumnsMenu`, `TableOrdering`, `TablePaginationActions`, `TableResultsBar`, `TableSearchField`, `TableErrorState`, `NoRecords`, `HeaderHelp`, `RowActions`, `RowActionButton`, `RowActionsMore`, `RowSelectCell`, `ExpandableRowTrigger`.
- **Carga, alertas y utilidades (`loader/*`, `sweet-alert/*`, `progress-bar/*`, `sanitize-html/*`, `scroll-bar/*`):** `AppLoader`, `Loading`, `StaleWhileLoading`, esqueletos genéricos, SweetAlert2 perezoso (`swal`, `confirmAlert`, `toastAlert`, `sweet-alert.css`), `LinearProgressWithLabel`, `SanitizeHTML`, `ScrollBar`.

## Uso por subruta

```tsx
import { createAppTheme } from '@tsepulvedacaroca01/mui-kit/theme/createAppTheme';
import ColorModeProvider from '@tsepulvedacaroca01/mui-kit/color-mode/ColorModeProvider';
import AdvancedTable from '@tsepulvedacaroca01/mui-kit/tables/AdvancedTable';
```
