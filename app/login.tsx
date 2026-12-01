import { useAuth } from '@/contexts/AuthContext'
import { zodResolver } from '@hookform/resolvers/zod'
import { router } from 'expo-router'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Alert, Text, View } from 'react-native'
import { z } from 'zod'
import { AuthShell, Field, PrimaryButton, TextButton, Wordmark } from '../components/am'
import { Font, FontSize } from '../constants/theme'
import { createThemedStyles } from '../hooks/use-app-theme'
import { mensagemDeErro } from '../services/api'
import { login } from '../services/auth'

const schema = z.object({
  email: z.string().trim().email('Email inválido'),
  senha: z.string().min(1, 'Digite sua senha'),
})

type LoginForm = z.infer<typeof schema>

export default function Login() {
  const { control, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(schema),
  })
  const [carregando, setCarregando] = useState(false)
  const { refetchUser } = useAuth()
  const s = useStyles()

  const onSubmit = async (dados: LoginForm) => {
    try {
      setCarregando(true)
      await login(dados)
      await refetchUser()
      router.replace('/(tabs)')
    } catch (err) {
      Alert.alert('Erro', mensagemDeErro(err, 'Email ou senha incorretos.'))
    } finally {
      setCarregando(false)
    }
  }

  return (
    <AuthShell>
      <Wordmark />
      <Text style={s.lead}>Saiba quanto sobrou no mês e quanto ainda pode faturar no ano.</Text>

      <View style={s.form}>
        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, value } }) => (
            <Field
              label="Email"
              placeholder="seu@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              returnKeyType="next"
              value={value}
              onChangeText={onChange}
              error={errors.email?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="senha"
          render={({ field: { onChange, value } }) => (
            <Field
              label="Senha"
              placeholder="Sua senha"
              secureTextEntry
              autoComplete="current-password"
              returnKeyType="go"
              onSubmitEditing={() => handleSubmit(onSubmit)()}
              value={value}
              onChangeText={onChange}
              error={errors.senha?.message}
            />
          )}
        />
        <View style={s.esqueci}>
          <TextButton label="Esqueci minha senha" onPress={() => router.push('/esqueci-senha')} />
        </View>

        <PrimaryButton label="Entrar" onPress={handleSubmit(onSubmit)} loading={carregando} />
      </View>

      <View style={s.rodape}>
        <Text style={s.rodapeTexto}>Não tem conta?</Text>
        <TextButton label="Cadastre-se" onPress={() => router.push('/cadastro')} />
      </View>
    </AuthShell>
  )
}

const useStyles = createThemedStyles(c => ({
  lead: { fontFamily: Font.regular, fontSize: FontSize.lg, lineHeight: 22, color: c.text2, marginTop: 18, maxWidth: 300 },
  form: { marginTop: 40 },
  esqueci: { alignItems: 'flex-end', marginTop: -8, marginBottom: 12 },
  rodape: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, marginTop: 'auto', paddingTop: 32 },
  rodapeTexto: { fontFamily: Font.regular, fontSize: FontSize.body, color: c.muted },
}))
