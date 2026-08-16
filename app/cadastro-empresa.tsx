import { zodResolver } from '@hookform/resolvers/zod'
import { router } from 'expo-router'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Alert, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { z } from 'zod'
import { createEmpresa } from '../services/empresa'

const schema = z.object({
  nome: z.string().min(2, 'Nome obrigatório'),
  cnpj: z.string()
    .min(14, 'CNPJ inválido')
    .regex(/^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/, 'Formato: 00.000.000/0000-00'),
  atividade: z.string().min(2, 'Descreva a atividade'),
  tipoTributacao: z.enum(['COMERCIO', 'INDUSTRIA', 'SERVICO', 'COMERCIO_SERVICO']),
})

type EmpresaForm = z.infer<typeof schema>

const tributacoes = [
  { label: 'Comércio', value: 'COMERCIO' },
  { label: 'Indústria', value: 'INDUSTRIA' },
  { label: 'Serviço', value: 'SERVICO' },
  { label: 'Comércio e Serviço', value: 'COMERCIO_SERVICO' },
]

export default function CadastroEmpresa() {
  const { control, handleSubmit, formState: { errors }, watch, setValue } = useForm<EmpresaForm>({
    resolver: zodResolver(schema),
    defaultValues: { tipoTributacao: 'SERVICO' },
  })
  const [carregando, setCarregando] = useState(false)
  const tributacaoSelecionada = watch('tipoTributacao')

  const onSubmit = async (dados: EmpresaForm) => {
    try {
      setCarregando(true)
      await createEmpresa({ ...dados, tipo: 'MEI' })
      router.replace('/(tabs)')
    } catch (err) {
      Alert.alert('Erro', 'Não foi possível cadastrar a empresa. Tente novamente.')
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
            <Text className="text-white text-2xl font-black">Sua empresa</Text>
            <Text className="text-white/40 text-sm mt-1 text-center">
              Só mais um passo para começar a organizar suas finanças
            </Text>
          </View>

          <View className="gap-4">
            <View>
              <Text className="text-white/50 text-xs font-bold uppercase tracking-wider mb-2">Nome da empresa</Text>
              <Controller
                control={control}
                name="nome"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    className="bg-white/10 border border-white/10 rounded-xl px-4 py-3.5 text-white text-base"
                    placeholder="Ex: Mercearia Silva"
                    placeholderTextColor="rgba(255,255,255,0.3)"
                    value={value}
                    onChangeText={onChange}
                  />
                )}
              />
              {errors.nome && <Text className="text-red-400 text-xs mt-1">{errors.nome.message}</Text>}
            </View>

            <View>
              <Text className="text-white/50 text-xs font-bold uppercase tracking-wider mb-2">CNPJ</Text>
              <Controller
                control={control}
                name="cnpj"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    className="bg-white/10 border border-white/10 rounded-xl px-4 py-3.5 text-white text-base"
                    placeholder="00.000.000/0000-00"
                    placeholderTextColor="rgba(255,255,255,0.3)"
                    value={value}
                    onChangeText={onChange}
                  />
                )}
              />
              {errors.cnpj && <Text className="text-red-400 text-xs mt-1">{errors.cnpj.message}</Text>}
            </View>

            <View>
              <Text className="text-white/50 text-xs font-bold uppercase tracking-wider mb-2">Ramo de atividade</Text>
              <Controller
                control={control}
                name="atividade"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    className="bg-white/10 border border-white/10 rounded-xl px-4 py-3.5 text-white text-base"
                    placeholder="Ex: Desenvolvimento de software"
                    placeholderTextColor="rgba(255,255,255,0.3)"
                    value={value}
                    onChangeText={onChange}
                  />
                )}
              />
              {errors.atividade && <Text className="text-red-400 text-xs mt-1">{errors.atividade.message}</Text>}
            </View>

            <View>
              <Text className="text-white/50 text-xs font-bold uppercase tracking-wider mb-2">Tipo de tributação</Text>
              <View className="flex-row flex-wrap gap-2">
                {tributacoes.map(t => (
                  <TouchableOpacity
                    key={t.value}
                    onPress={() => setValue('tipoTributacao', t.value as any)}
                    className={`px-4 py-2.5 rounded-xl border ${
                      tributacaoSelecionada === t.value
                        ? 'bg-[#00a86b] border-[#00a86b]'
                        : 'bg-white/10 border-white/10'
                    }`}
                  >
                    <Text className={`text-xs font-bold ${
                      tributacaoSelecionada === t.value ? 'text-white' : 'text-white/50'
                    }`}>
                      {t.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <TouchableOpacity
              onPress={handleSubmit(onSubmit)}
              disabled={carregando}
              className="bg-[#00a86b] rounded-xl py-4 items-center mt-4"
              style={{ opacity: carregando ? 0.6 : 1 }}
            >
              <Text className="text-white font-black text-base">
                {carregando ? 'Criando empresa...' : 'Concluir cadastro'}
              </Text>
            </TouchableOpacity>
          </View>

        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}