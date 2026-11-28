import { zodResolver } from '@hookform/resolvers/zod'
import { router } from 'expo-router'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Alert, Text, View } from 'react-native'
import { useAuth } from '../contexts/AuthContext'
import { z } from 'zod'
import { AuthShell, AuthTitle, Field, PrimaryButton, TextButton } from '../components/am'
import { Font, FontSize, Spacing } from '../constants/theme'
import { createThemedStyles } from '../hooks/use-app-theme'
import { mensagemDeErro } from '../services/api'
import { register as registerUser } from '../services/auth'

const schema = z.object({
  nome: z.string().min(2, 'Nome obrigatório'),
  email: z.string().trim().email('Email inválido'),
  senha: z.string().min(8, 'Mínimo 8 caracteres'),
  confirmarSenha: z.string(),
}).refine(data => data.senha === data.confirmarSenha, {
  message: 'As senhas não coincidem',
  path: ['confirmarSenha'],
})

type CadastroForm = z.infer<typeof schema>

export default function Cadastro() {
  const { control, handleSubmit, formState: { errors } } = useForm<CadastroForm>({
    resolver: zodResolver(schema),
  })
  const [carregando, setCarregando] = useState(false)
  const { refetchUser } = useAuth()
  const s = useStyles()

  const onSubmit = async (dados: CadastroForm) => {
    try {
      setCarregando(true)
      await registerUser(dados)
      await refetchUser()
      router.replace('/cadastro-empresa')
    } catch (err) {
      Alert.alert('Erro', mensagemDeErro(err, 'Não foi possível criar a conta. Tente novamente.'))
    } finally {
      setCarregando(false)
    }
  }

  return (
    <AuthShell>
      <AuthTitle title="Criar conta" lead="Comece a organizar o dinheiro do seu MEI." />

      <Controller control={control} name="nome" render={({ field: { onChange, value } }) => (
        <Field label="Nome" placeholder="Seu nome completo" autoComplete="name" value={value} onChangeText={onChange} error={errors.nome?.message} />
      )} />
      <Controller control={control} name="email" render={({ field: { onChange, value } }) => (
        <Field label="Email" placeholder="seu@email.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" value={value} onChangeText={onChange} error={errors.email?.message} />
      )} />
      <Controller control={control} name="senha" render={({ field: { onChange, value } }) => (
        <Field label="Senha" placeholder="Mínimo 8 caracteres" secureTextEntry autoComplete="new-password" value={value} onChangeText={onChange} error={errors.senha?.message} />
      )} />
      <Controller control={control} name="confirmarSenha" render={({ field: { onChange, value } }) => (
        <Field label="Confirmar senha" placeholder="Repita a senha" secureTextEntry value={value} onChangeText={onChange} error={errors.confirmarSenha?.message} />
      )} />

      <PrimaryButton label="Criar conta" onPress={handleSubmit(onSubmit)} loading={carregando} style={{ marginTop: Spacing.sm }} />

      <View style={s.rodape}>
        <Text style={s.rodapeTexto}>Já tem conta?</Text>
        <TextButton label="Entrar" onPress={() => router.push('/login')} />
      </View>
    </AuthShell>
  )
}

const useStyles = createThemedStyles(c => ({
  rodape: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, marginTop: 24 },
  rodapeTexto: { fontFamily: Font.regular, fontSize: FontSize.body, color: c.muted },
}))
