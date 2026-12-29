import { Field } from 'react-final-form'
import styles from './CalendarDateInput.module.scss'

/** Report dates are calendar values, independent of browser timezone. */
export function CalendarDateInput({ name, label }: { name: string; label: string }) {
  return <Field<string> name={name}>
    {({ input, meta }) => <label className={styles.field}>
      <span>{label}</span>
      <input {...input} type="date" aria-invalid={Boolean(meta.touched && meta.error)} />
      {meta.touched && meta.error && <span role="alert">{meta.error}</span>}
    </label>}
  </Field>
}
