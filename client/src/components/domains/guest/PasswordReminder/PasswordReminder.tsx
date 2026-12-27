import { Alert } from 'antd'
import { Link } from 'react-router-dom'
import styles from './PasswordReminder.module.scss'

export const PasswordReminder = () => (
  <div className={styles.loginWrapper}>
    <div className={styles.formWrapper}>
      <h2>Przypomnij hasło</h2>
      <Alert
        type="info"
        showIcon
        message="Odzyskiwanie hasła jest chwilowo niedostępne."
        description="Skontaktuj się z administratorem, aby odzyskać dostęp do konta."
      />
      <Link to="/login" style={{ marginTop: 16 }}>
        Wróć do logowania
      </Link>
    </div>
  </div>
)
