import type { ThemeConfig } from 'antd'
import tokens from './designTokens.json'

// Keep the existing identity and control size; PR C controls the visual redesign.
export const appTheme: ThemeConfig = {
  token: {
    fontFamily: tokens.type.family,
    colorPrimary: tokens.color.success,
    colorError: tokens.color.danger,
  },
  components: {
    Button: {
      borderRadius: tokens.radius.control,
      padding: tokens.space.xl,
      colorPrimary: tokens.color.success,
    },
  },
}
