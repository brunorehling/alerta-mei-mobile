import { zodResolver } from '@hookform/resolvers/zod'
import { router } from 'expo-router'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Alert, View } from 'react-native'
import { z } from 'zod'
import { AuthShell, AuthTitle, ChoiceChips, Field, FieldLabel, PrimaryButton } from '../components/am'
import { Spacing } from '../constants/theme'
import { useEmpresa } from '../contexts/empresaContext'
import { mensagemDeErro } from '../services/api'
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

const tributacoes: { label: string; value: EmpresaForm['tipoTributacao'] }[] = [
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
  const { refetchEmpresa } = useEmpresa()
  const tributacaoSelecionada = watch('tipoTributacao')

  const onSubmit = async (dados: EmpresaForm) => {
    try {
      setCarregando(true)
      await createEmpresa({ ...dados, tipo: 'MEI' })
      await refetchEmpresa()
      router.replace('/(tabs)')
    } catch (err) {
      Alert.alert('Erro', mensagemDeErro(err, 'Não foi possível cadastrar a empresa. Tente novamente.'))
    } finally {
      setCarregando(false)
    }
  }

  return (
    <AuthShell>
      <AuthTitle title="Sua empresa" lead="Só mais um passo para começar." />

      <Controller control={control} name="nome" render={({ field: { onChange, value } }) => (
        <Field label="Nome da empresa" placeholder="Ex.: Mercearia Silva" value={value} onChangeText={onChange} error={errors.nome?.message} />
      )} />
      <Controller control={control} name="cnpj" render={({ field: { onChange, value } }) => (
        <Field label="CNPJ" placeholder="00.000.000/0000-00" keyboardType="numbers-and-punctuation" value={value} onChangeText={onChange} error={errors.cnpj?.message} />
      )} />
      <Controller control={control} name="atividade" render={({ field: { onChange, value } }) => (
        <Field label="Ramo de atividade" placeholder="Ex.: mecânica de veículos" value={value} onChangeText={onChange} error={errors.atividade?.message} />
      )} />

      <View style={{ marginBottom: Spacing.xl }}>
        <FieldLabel>Tipo de tributação</FieldLabel>
        <ChoiceChips
          value={tributacaoSelecionada}
          onChange={v => setValue('tipoTributacao', v)}
          options={tributacoes}
        />
      </View>

      <PrimaryButton label="Concluir cadastro" onPress={handleSubmit(onSubmit)} loading={carregando} />
    </AuthShell>
  )
}
