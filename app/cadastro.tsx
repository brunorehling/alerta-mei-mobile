import { zodResolver } from '@hookform/resolvers/zod'
import { router } from 'expo-router'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Alert, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { z } from 'zod'
import { register as registerUser } from '../services/auth'

const schema = z.object({
  nome: z.string().min(2, 'Nome obrigatório'),
  email: z.string().email('Email inválido'),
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

  const onSubmit = async (dados: CadastroForm) => {
    try {
      setCarregando(true)
      await registerUser(dados)
      router.replace('/cadastro-empresa')
    } catch (err) {
      Alert.alert('Erro', 'Não foi possível criar a conta. Tente novamente.')
    } finally {
      setCarregando(false)
    }
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-[#1a1814]"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <View className="flex-1 justify-center px-6 py-12">

          <View className="items-center mb-8">
            <View className="w-16 h-16 bg-[#00a86b] rounded-2xl items-center justify-center mb-4">
              <Text className="text-3xl">🔔</Text>
            </View>
            <Text className="text-white text-2xl font-black">Criar conta</Text>
            <Text className="text-white/40 text-sm mt-1">Comece a organizar suas finanças</Text>
          </View>

          <View className="gap-4">
            <View>
              <Text className="text-white/50 text-xs font-bold uppercase tracking-wider mb-2">Nome</Text>
              <Controller
                control={control}
                name="nome"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    className="bg-white/10 border border-white/10 rounded-xl px-4 py-3.5 text-white text-base"
                    placeholder="Seu nome completo"
                    placeholderTextColor="rgba(255,255,255,0.3)"
                    value={value}
                    onChangeText={onChange}
                  />
                )}
              />
              {errors.nome && <Text className="text-red-400 text-xs mt-1">{errors.nome.message}</Text>}
            </View>

            <View>
              <Text className="text-white/50 text-xs font-bold uppercase tracking-wider mb-2">Email</Text>
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    className="bg-white/10 border border-white/10 rounded-xl px-4 py-3.5 text-white text-base"
                    placeholder="seu@email.com"
                    placeholderTextColor="rgba(255,255,255,0.3)"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={value}
                    onChangeText={onChange}
                  />
                )}
              />
              {errors.email && <Text className="text-red-400 text-xs mt-1">{errors.email.message}</Text>}
            </View>

            <View>
              <Text className="text-white/50 text-xs font-bold uppercase tracking-wider mb-2">Senha</Text>
              <Controller
                control={control}
                name="senha"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    className="bg-white/10 border border-white/10 rounded-xl px-4 py-3.5 text-white text-base"
                    placeholder="Mínimo 8 caracteres"
                    placeholderTextColor="rgba(255,255,255,0.3)"
                    secureTextEntry
                    value={value}
                    onChangeText={onChange}
                  />
                )}
              />
              {errors.senha && <Text className="text-red-400 text-xs mt-1">{errors.senha.message}</Text>}
            </View>

            <View>
              <Text className="text-white/50 text-xs font-bold uppercase tracking-wider mb-2">Confirmar senha</Text>
              <Controller
                control={control}
                name="confirmarSenha"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    className="bg-white/10 border border-white/10 rounded-xl px-4 py-3.5 text-white text-base"
                    placeholder="Repita a senha"
                    placeholderTextColor="rgba(255,255,255,0.3)"
                    secureTextEntry
                    value={value}
                    onChangeText={onChange}
                  />
                )}
              />
              {errors.confirmarSenha && <Text className="text-red-400 text-xs mt-1">{errors.confirmarSenha.message}</Text>}
            </View>

            <TouchableOpacity
              onPress={handleSubmit(onSubmit)}
              disabled={carregando}
              className="bg-[#00a86b] rounded-xl py-4 items-center mt-2"
              style={{ opacity: carregando ? 0.6 : 1 }}
            >
              <Text className="text-white font-black text-base">
                {carregando ? 'Criando conta...' : 'Criar conta'}
              </Text>
            </TouchableOpacity>
          </View>

          <View className="flex-row justify-center mt-8">
            <Text className="text-white/40 text-sm">Já tem conta? </Text>
            <TouchableOpacity onPress={() => router.push('/login')}>
              <Text className="text-[#00a86b] text-sm font-bold">Entrar</Text>
            </TouchableOpacity>
          </View>

        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}