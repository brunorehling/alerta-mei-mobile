import { zodResolver } from '@hookform/resolvers/zod'
import { isAxiosError } from 'axios'
import { router } from 'expo-router'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Alert, Text, View } from 'react-native'
import { z } from 'zod'
import { AuthShell, AuthTitle, Field, Notice, PrimaryButton, TextButton } from '../components/am'
import { Font, FontSize, Spacing } from '../constants/theme'
import { createThemedStyles } from '../hooks/use-app-theme'
import { forgotPassword } from '../services/auth'

const schema = z.object({
  email: z.string().trim().email('Email inválido'),
})

type EsqueciSenhaForm = z.infer<typeof schema>

export default function EsqueciSenha() {
  const { control, handleSubmit, formState: { errors } } = useForm<EsqueciSenhaForm>({
    resolver: zodResolver(schema),
  })
  const [carregando, setCarregando] = useState(false)
  const [mensagem, setMensagem] = useState<string | null>(null)
  const s = useStyles()

  const onSubmit = async ({ email }: EsqueciSenhaForm) => {
    try {
      setCarregando(true)
      setMensagem(await forgotPassword(email))
    } catch (err) {
      const msg = isAxiosError(err) ? err.response?.data?.message : undefined
      Alert.alert('Erro', msg ?? 'Não foi possível enviar o email. Tente novamente.')
    } finally {
      setCarregando(false)
    }
  }

  return (
    <AuthShell>
      <AuthTitle title="Esqueci a senha" lead="Informe seu email e enviaremos um link para criar uma nova senha." />

      {mensagem ? (
        <View style={{ gap: Spacing.lg }}>
          <Notice tone="verde">
            <Text style={s.noticeTexto}>{mensagem}</Text>
            <Text style={s.noticeNota}>O link vale por 60 minutos.</Text>
          </Notice>
          <PrimaryButton label="Já tenho o link" onPress={() => router.push('/recuperar-senha')} />
        </View>
      ) : (
        <View>
          <Controller control={control} name="email" render={({ field: { onChange, value } }) => (
            <Field label="Email" placeholder="seu@email.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" value={value} onChangeText={onChange} error={errors.email?.message} />
          )} />
          <PrimaryButton label="Enviar link" onPress={handleSubmit(onSubmit)} loading={carregando} style={{ marginTop: Spacing.sm }} />
        </View>
      )}

      <View style={s.rodape}>
        <TextButton label="Voltar para o login" onPress={() => router.replace('/login')} />
      </View>
    </AuthShell>
  )
}

const useStyles = createThemedStyles(c => ({
  noticeTexto: { fontFamily: Font.regular, fontSize: FontSize.base, lineHeight: 21, color: c.text },
  noticeNota: { fontFamily: Font.regular, fontSize: FontSize.small, color: c.muted },
  rodape: { alignItems: 'center', marginTop: 24 },
}))
