import { useAuth } from '@/contexts/AuthContext'
import { zodResolver } from '@hookform/resolvers/zod'
import { router } from 'expo-router'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Alert, Image, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { z } from 'zod'
import { login } from '../services/auth'

const schema = z.object({
  email: z.string().email('Email inválido'),
  senha: z.string().min(1, 'Digite sua senha'),
})

type LoginForm = z.infer<typeof schema>

export default function Login() {
  const { control, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(schema),
  })
  const [carregando, setCarregando] = useState(false)
  const { refetchUser } = useAuth()

  const onSubmit = async (dados: LoginForm) => {
    try {
      setCarregando(true)
      await login(dados)
      await refetchUser()
      router.replace('/(tabs)')
    } catch (err) {
      Alert.alert('Erro', 'Email ou senha incorretos.')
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
        <View className="flex-1 justify-center px-6">

          <View className="items-center mb-10">
            <View className="w-16 h-16 items-center justify-center mb-4">
              <Image
                source={require('../assets/images/icon.png')}
                className="w-10 h-10"
                resizeMode="contain"
              />
            </View>
            <Text className="text-white text-2xl font-black">AlertaMEI</Text>
            <Text className="text-white/40 text-sm mt-1">Gestão inteligente para o seu MEI</Text>
          </View>

          <View className="gap-4">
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
                    placeholder="••••••••"
                    placeholderTextColor="rgba(255,255,255,0.3)"
                    secureTextEntry
                    value={value}
                    onChangeText={onChange}
                  />
                )}
              />
              {errors.senha && <Text className="text-red-400 text-xs mt-1">{errors.senha.message}</Text>}
            </View>

            <TouchableOpacity
              onPress={handleSubmit(onSubmit)}
              disabled={carregando}
              className="bg-[#00a86b] rounded-xl py-4 items-center mt-2"
              style={{ opacity: carregando ? 0.6 : 1 }}
            >
              <Text className="text-white font-black text-base">
                {carregando ? 'Entrando...' : 'Entrar'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* LINK CADASTRO */}
          <View className="flex-row justify-center mt-8">
            <Text className="text-white/40 text-sm">Não tem conta? </Text>
            <TouchableOpacity onPress={() => router.push('/cadastro')}>
              <Text className="text-[#00a86b] text-sm font-bold">Cadastre-se</Text>
            </TouchableOpacity>
          </View>

        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}