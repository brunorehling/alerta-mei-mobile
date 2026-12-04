import { zodResolver } from '@hookform/resolvers/zod'
import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { Alert, View } from 'react-native'
import { z } from 'zod'
import { senhaForte } from '../utils/senha'
import { AuthShell, AuthTitle, Field, PrimaryButton, SenhaChecklist, TextButton } from '../components/am'
import { Spacing } from '../constants/theme'
import { mensagemDeErro } from '../services/api'
import { resetPassword } from '../services/auth'

// Aceita tanto o token puro quanto o link completo do email (…/recuperar-senha?token=…)
const extrairToken = (texto: string) => {
  const match = texto.match(/[?&]token=([^&\s]+)/)
  return (match ? decodeURIComponent(match[1]) : texto).trim()
}

const schema = z.object({
  token: z.string().trim().min(1, 'Cole o link ou código recebido por email'),
  novaSenha: senhaForte,
  confirmarNovaSenha: z.string(),
}).refine(data => data.novaSenha === data.confirmarNovaSenha, {
  message: 'As senhas não coincidem',
  path: ['confirmarNovaSenha'],
})

type RecuperarSenhaForm = z.infer<typeof schema>

export default function RecuperarSenha() {
  // Preenchido quando o app é aberto pelo deep link alertameimobile://recuperar-senha?token=…
  const params = useLocalSearchParams<{ token?: string }>()
  const tokenDoLink = typeof params.token === 'string' ? params.token : ''

  const { control, handleSubmit, formState: { errors } } = useForm<RecuperarSenhaForm>({
    resolver: zodResolver(schema),
    defaultValues: { token: tokenDoLink, novaSenha: '', confirmarNovaSenha: '' },
  })
  const [carregando, setCarregando] = useState(false)
  const novaSenha = useWatch({ control, name: 'novaSenha' })

  const onSubmit = async (dados: RecuperarSenhaForm) => {
    try {
      setCarregando(true)
      const mensagem = await resetPassword({ ...dados, token: extrairToken(dados.token) })
      Alert.alert('Pronto', `${mensagem} Entre com a nova senha.`, [
        { text: 'OK', onPress: () => router.replace('/login') },
      ])
    } catch (err) {
      Alert.alert('Erro', mensagemDeErro(err, 'Não foi possível redefinir a senha. Tente novamente.'))
    } finally {
      setCarregando(false)
    }
  }

  return (
    <AuthShell>
      <AuthTitle title="Nova senha" lead="Escolha uma nova senha para sua conta." />

      {!tokenDoLink && (
        <Controller control={control} name="token" render={({ field: { onChange, value } }) => (
          <Field label="Link do email" placeholder="Cole aqui o link recebido" autoCapitalize="none" autoCorrect={false} value={value} onChangeText={onChange} error={errors.token?.message} />
        )} />
      )}
      <Controller control={control} name="novaSenha" render={({ field: { onChange, value } }) => (
        <Field label="Nova senha" placeholder="Letras e números, mínimo 8" secureTextEntry autoComplete="new-password" value={value} onChangeText={onChange} error={errors.novaSenha?.message} />
      )} />
      <SenhaChecklist senha={novaSenha} />
      <Controller control={control} name="confirmarNovaSenha" render={({ field: { onChange, value } }) => (
        <Field label="Confirmar nova senha" placeholder="Repita a senha" secureTextEntry value={value} onChangeText={onChange} error={errors.confirmarNovaSenha?.message} />
      )} />

      <PrimaryButton label="Salvar nova senha" onPress={handleSubmit(onSubmit)} loading={carregando} style={{ marginTop: Spacing.sm }} />

      <View style={{ alignItems: 'center', marginTop: 24 }}>
        <TextButton label="Voltar para o login" onPress={() => router.replace('/login')} />
      </View>
    </AuthShell>
  )
}
