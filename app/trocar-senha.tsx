import { zodResolver } from '@hookform/resolvers/zod'
import { router } from 'expo-router'
import { useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { Alert, View } from 'react-native'
import { z } from 'zod'
import { senhaForte } from '../utils/senha'
import { AuthShell, AuthTitle, Field, PrimaryButton, SenhaChecklist, TextButton } from '../components/am'
import { Spacing } from '../constants/theme'
import { mensagemDeErro } from '../services/api'
import { changePassword } from '../services/auth'

const schema = z.object({
  senhaAtual: z.string().min(1, 'Informe a senha atual'),
  novaSenha: senhaForte,
  confirmarNovaSenha: z.string(),
})
  .refine(d => d.novaSenha === d.confirmarNovaSenha, { message: 'As senhas não coincidem', path: ['confirmarNovaSenha'] })
  .refine(d => d.novaSenha !== d.senhaAtual, { message: 'A nova senha deve ser diferente da atual', path: ['novaSenha'] })

type TrocarSenhaForm = z.infer<typeof schema>

export default function TrocarSenha() {
  const { control, handleSubmit, formState: { errors } } = useForm<TrocarSenhaForm>({
    resolver: zodResolver(schema),
    defaultValues: { senhaAtual: '', novaSenha: '', confirmarNovaSenha: '' },
  })
  const [carregando, setCarregando] = useState(false)
  const novaSenha = useWatch({ control, name: 'novaSenha' })

  const voltar = () => (router.canGoBack() ? router.back() : router.replace('/configuracoes'))

  const onSubmit = async (dados: TrocarSenhaForm) => {
    try {
      setCarregando(true)
      const mensagem = await changePassword(dados)
      Alert.alert('Pronto', `${mensagem} Nos outros aparelhos será preciso entrar de novo.`, [
        { text: 'OK', onPress: voltar },
      ])
    } catch (err) {
      Alert.alert('Erro', mensagemDeErro(err, 'Não foi possível trocar a senha. Tente novamente.'))
    } finally {
      setCarregando(false)
    }
  }

  return (
    <AuthShell>
      <AuthTitle title="Trocar senha" lead="Confirme a senha atual e escolha uma nova." />

      <Controller control={control} name="senhaAtual" render={({ field: { onChange, value } }) => (
        <Field label="Senha atual" secureTextEntry autoComplete="current-password" value={value} onChangeText={onChange} error={errors.senhaAtual?.message} />
      )} />
      <Controller control={control} name="novaSenha" render={({ field: { onChange, value } }) => (
        <Field label="Nova senha" placeholder="Letras e números, mínimo 8" secureTextEntry autoComplete="new-password" value={value} onChangeText={onChange} error={errors.novaSenha?.message} />
      )} />
      <SenhaChecklist senha={novaSenha} />
      <Controller control={control} name="confirmarNovaSenha" render={({ field: { onChange, value } }) => (
        <Field label="Confirmar nova senha" placeholder="Repita a nova senha" secureTextEntry autoComplete="new-password" value={value} onChangeText={onChange} error={errors.confirmarNovaSenha?.message} />
      )} />

      <PrimaryButton label="Salvar nova senha" onPress={handleSubmit(onSubmit)} loading={carregando} style={{ marginTop: Spacing.sm }} />

      <View style={{ alignItems: 'center', marginTop: 24, gap: 4 }}>
        <TextButton label="Esqueci a senha atual" onPress={() => router.push('/esqueci-senha')} />
        <TextButton label="Cancelar" tone="muted" onPress={voltar} />
      </View>
    </AuthShell>
  )
}
