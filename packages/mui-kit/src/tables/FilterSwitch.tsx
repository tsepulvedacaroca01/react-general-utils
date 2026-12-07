import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import React from 'react';

export type FilterSwitchProps = {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

/** Filtro booleano compacto para usar en `FilterDrawerSection`. */
function FilterSwitch({ label, checked, onChange }: FilterSwitchProps) {
  return (
    <FormControlLabel
      labelPlacement="start"
      label={label}
      control={<Switch size="small" checked={checked} onChange={(_event, next) => onChange(next)} />}
      sx={{
        m: 0,
        gap: 1,
        flexShrink: 0,
        '& .MuiFormControlLabel-label': { fontSize: '0.875rem', color: 'text.secondary' },
      }}
    />
  );
}

export default FilterSwitch;
