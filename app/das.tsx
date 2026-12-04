import Feather from "@expo/vector-icons/Feather";
import * as Clipboard from "expo-clipboard";
import { router } from "expo-router";
import { useEffect, useRef, useState, type ComponentProps } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import {
  Band,
  BandAction,
  ErroCarga,
  Money,
  PrimaryButton,
  Sign,
  Skeleton,
} from "../components/am";
import AssinaturaAviso from "../components/assinaturaAviso";
import { Font, FontSize, Radius, Spacing } from "../constants/theme";
import { useEmpresa } from "../contexts/empresaContext";
import { createThemedStyles, useColors } from "../hooks/use-app-theme";
import { assinaturaExigida, mensagemDeErro } from "../services/api";
import {
  desmarcarDasPago,
  getDas,
  marcarDasPago,
  type CompetenciaDas,
  type DasComplementar,
  type DasResumo,
} from "../services/das";
import { avisarDasMudou, useLancamentosMudaram } from "../services/eventos";
import { brl, competenciaPorExtenso, dataPura } from "../utils/format";

type FeatherName = ComponentProps<typeof Feather>["name"];

/** "Vence em 21/12/2026", "Vence hoje" ou "Venceu em 20/11/2026", conforme o prazo que vem da API. */
function frasePrazo(item: CompetenciaDas) {
  if (item.status === "PAGO") {
    return item.pagoEm ? `Pago em ${dataPura(item.pagoEm)}` : "Pago";
  }
  if (item.diasParaVencimento === 0) return "Vence hoje";
  if (item.status === "ATRASADO") return `Venceu em ${dataPura(item.vencimento)}`;
  return `Vence em ${dataPura(item.vencimento)}`;
}

export default function Das() {
  const { empresa } = useEmpresa();
  const s = useStyles();
  const c = useColors();
  const anoAtual = new Date().getFullYear();

  const [ano, setAno] = useState(anoAtual);
  const [resumo, setResumo] = useState<DasResumo | null>(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState(false);
  // Competência sendo marcada/desmarcada: trava os botões até a API responder
  const [salvando, setSalvando] = useState<string | null>(null);
  const requisicao = useRef(0);

  /**
   * Busca o resumo. Quem quer o esqueleto/spinner liga o loading antes (trocarAno, tentarDeNovo);
   * silencioso = uma falha não troca a tela pelo erro (recarga depois de "Já paguei", por exemplo).
   * O contador descarta respostas atrasadas quando o ano muda rápido.
   */
  const buscar = (silencioso = false) => {
    if (!empresa) return Promise.resolve();
    const id = ++requisicao.current;
    return getDas(empresa.id, ano)
      .then((dados) => {
        if (id !== requisicao.current) return;
        setResumo(dados);
        setErro(false);
      })
      .catch(() => {
        if (id === requisicao.current && !silencioso) setErro(true);
      })
      .finally(() => {
        if (id === requisicao.current) setLoading(false);
      });
  };

  useEffect(() => {
    buscar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [empresa, ano]);
  // O faturamento do ano muda o bloco do limite
  useLancamentosMudaram(() => buscar(true));

  const trocarAno = (novo: number) => {
    setLoading(true);
    setErro(false);
    setAno(novo);
  };

  const tentarDeNovo = () => {
    setLoading(true);
    setErro(false);
    buscar();
  };

  const voltar = () =>
    router.canGoBack() ? router.back() : router.replace("/");

  const abrir = (url: string) =>
    Linking.openURL(url).catch(() =>
      Alert.alert("Erro", "Não foi possível abrir o site. Tente de novo."),
    );

  // Confirmação no próprio botão por 2 s ("CNPJ copiado")
  const [copiado, setCopiado] = useState(false);
  const timerCopiado = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timerCopiado.current) clearTimeout(timerCopiado.current);
    },
    [],
  );

  /** Copia só os dígitos, que é o que o site da Receita aceita colado. */
  const copiarCnpj = async (cnpj: string) => {
    try {
      await Clipboard.setStringAsync(cnpj);
      setCopiado(true);
      if (timerCopiado.current) clearTimeout(timerCopiado.current);
      timerCopiado.current = setTimeout(() => setCopiado(false), 2000);
    } catch {
      Alert.alert("Erro", "Não foi possível copiar o CNPJ.");
    }
  };

  const alterarPagamento = async (item: CompetenciaDas, pagar: boolean) => {
    if (!empresa || salvando) return;
    setSalvando(item.competencia);
    try {
      if (pagar) await marcarDasPago(empresa.id, item.competencia);
      else await desmarcarDasPago(empresa.id, item.competencia);
      await buscar(true);
      avisarDasMudou();
    } catch (err) {
      // 403 de assinatura: o AssinaturaContext já avisa; só não deixa a tela num estado errado
      if (!assinaturaExigida(err)) {
        Alert.alert(
          "Erro",
          mensagemDeErro(err, "Não foi possível salvar. Tente novamente."),
        );
      }
      buscar(true);
    } finally {
      setSalvando(null);
    }
  };

  const confirmarPago = (item: CompetenciaDas) => {
    Alert.alert(
      "Marcar como pago?",
      `DAS de ${competenciaPorExtenso(item.competencia)}.`,
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Já paguei", onPress: () => alterarPagamento(item, true) },
      ],
    );
  };

  const confirmarDesfazer = (item: CompetenciaDas) => {
    Alert.alert(
      "Desfazer pagamento?",
      `DAS de ${competenciaPorExtenso(item.competencia)}.`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Desfazer",
          style: "destructive",
          onPress: () => alterarPagamento(item, false),
        },
      ],
    );
  };

  const navegacaoAno = (
    <View style={s.anoNav}>
      <Pressable
        onPress={() => trocarAno(ano - 1)}
        style={s.anoBtn}
        accessibilityLabel="Ano anterior"
        hitSlop={4}
      >
        <Feather name="chevron-left" size={22} color={c.text} />
      </Pressable>
      <Text style={s.anoNome}>{ano}</Text>
      <Pressable
        onPress={() => trocarAno(ano + 1)}
        disabled={ano >= anoAtual}
        style={s.anoBtn}
        accessibilityLabel="Próximo ano"
        hitSlop={4}
      >
        <Feather
          name="chevron-right"
          size={22}
          color={ano >= anoAtual ? c.ruleStrong : c.text}
        />
      </Pressable>
    </View>
  );

  const band = (
    <Band title="DAS" right={<BandAction label="Voltar" onPress={voltar} />} />
  );

  if (loading && !resumo) {
    return (
      <View style={s.screen}>
        {band}
        <View style={s.hero}>
          <Skeleton w={120} h={12} />
          <Skeleton w={220} h={56} style={{ marginTop: Spacing.md }} />
          <Skeleton w={180} h={16} style={{ marginTop: Spacing.md }} />
          <Skeleton h={54} style={{ marginTop: Spacing.xl }} />
        </View>
      </View>
    );
  }

  if (erro || !resumo) {
    return (
      <View style={s.screen}>
        {band}
        <ErroCarga onTentar={tentarDeNovo} />
      </View>
    );
  }

  const { proximo, links, complementar, cnpj } = resumo;

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content}>
      {band}
      <AssinaturaAviso />

      {/* Próximo DAS: não depende do ano escolhido */}
      <View style={s.hero}>
        <Sign>Próximo DAS</Sign>
        {proximo ? (
          <>
            <View style={{ marginTop: Spacing.sm }}>
              <Money valor={proximo.valorEstimado} size={FontSize.valor} />
            </View>
            <Text style={s.heroInfo}>
              Seu DAS de {competenciaPorExtenso(proximo.competencia, false)}{" "}
              {frasePrazo(proximo).toLowerCase()}.
            </Text>
            <Text style={s.estimado}>Valor estimado</Text>

            <PrimaryButton
              label="Gerar DAS"
              onPress={() => abrir(links.pgmei)}
              style={{ marginTop: Spacing.xl }}
            />
            <View style={s.acoes}>
              {cnpj && (
                <BotaoSecundario
                  icone={copiado ? "check" : "copy"}
                  label={copiado ? "CNPJ copiado" : "Copiar CNPJ"}
                  onPress={() => copiarCnpj(cnpj)}
                />
              )}
              <BotaoSecundario
                icone="check-square"
                label="Já paguei"
                onPress={() => confirmarPago(proximo)}
                disabled={salvando !== null}
                carregando={salvando === proximo.competencia}
              />
            </View>
          </>
        ) : (
          <Text style={s.heroInfo}>Nenhum DAS em aberto.</Text>
        )}

        {resumo.atrasados > 0 && (
          <Text style={s.atraso}>
            {resumo.atrasados === 1
              ? "Você tem 1 DAS atrasado."
              : `Você tem ${resumo.atrasados} DAS atrasados.`}
          </Text>
        )}
      </View>

      <View style={s.sec}>
        {navegacaoAno}
        {loading ? (
          <View style={s.carregando}>
            <ActivityIndicator size="small" color={c.muted} />
          </View>
        ) : resumo.competencias.length === 0 ? (
          <Text style={s.vazio}>Nenhum DAS neste ano.</Text>
        ) : (
          resumo.competencias.map((item, i) => (
            <LinhaCompetencia
              key={item.competencia}
              item={item}
              ultimo={i === resumo.competencias.length - 1}
              salvando={salvando}
              onPagar={() => confirmarPago(item)}
              onDesfazer={() => confirmarDesfazer(item)}
            />
          ))
        )}
      </View>

      <View style={s.sec}>
        <Sign style={s.secTitulo}>Limite MEI</Sign>
        <Limite dados={complementar.atual} projecao={complementar.projecao} />
      </View>
    </ScrollView>
  );
}

function BotaoSecundario({
  icone,
  label,
  onPress,
  disabled,
  carregando,
}: {
  icone: FeatherName;
  label: string;
  onPress: () => void;
  disabled?: boolean;
  carregando?: boolean;
}) {
  const s = useStyles();
  const c = useColors();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || carregando}
      accessibilityRole="button"
      accessibilityState={{
        disabled: disabled || carregando,
        busy: carregando,
      }}
      android_ripple={{ color: c.track }}
      style={[s.secundario, (disabled || carregando) && { opacity: 0.5 }]}
    >
      {carregando ? (
        <ActivityIndicator size="small" color={c.text} />
      ) : (
        <Feather name={icone} size={17} color={c.text} />
      )}
      <Text style={s.secundarioTexto}>{label}</Text>
    </Pressable>
  );
}

function LinhaCompetencia({
  item,
  ultimo,
  salvando,
  onPagar,
  onDesfazer,
}: {
  item: CompetenciaDas;
  ultimo: boolean;
  salvando: string | null;
  onPagar: () => void;
  onDesfazer: () => void;
}) {
  const s = useStyles();
  const c = useColors();
  const pago = item.status === "PAGO";
  const ocupado = salvando === item.competencia;
  const valor = pago ? (item.valorPago ?? item.valorEstimado) : item.valorEstimado;

  return (
    <View style={[s.linha, ultimo && s.semBorda]}>
      <View style={s.linhaInfo}>
        <Text style={s.linhaTitulo}>
          {competenciaPorExtenso(item.competencia, false)}
        </Text>
        <Text
          style={[
            s.linhaMeta,
            item.status === "ATRASADO" && { color: c.vermelhaTxt },
          ]}
        >
          {frasePrazo(item)}
        </Text>
      </View>
      <View style={s.linhaLado}>
        <Text style={s.linhaValor}>{brl(valor)}</Text>
        <Pressable
          onPress={pago ? onDesfazer : onPagar}
          disabled={salvando !== null}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={`${pago ? "Desfazer pagamento" : "Marcar como pago"}: ${competenciaPorExtenso(item.competencia)}`}
          style={[
            s.linhaAcao,
            salvando !== null && !ocupado && { opacity: 0.4 },
          ]}
        >
          {ocupado ? (
            <ActivityIndicator size="small" color={c.muted} />
          ) : (
            <Text style={s.linhaAcaoTexto}>
              {pago ? "Desfazer" : "Já paguei"}
            </Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

/** Faturamento do ano contra o limite; uma linha a mais só quando passa do limite. */
function Limite({
  dados,
  projecao,
}: {
  dados: DasComplementar;
  projecao: DasComplementar | null;
}) {
  const s = useStyles();
  const c = useColors();
  return (
    <View style={s.limite}>
      <Text style={s.limiteTexto}>
        <Text style={s.forte}>{brl(dados.faturamentoAnual)}</Text> de{" "}
        {brl(dados.limiteAnual)}
      </Text>
      {projecao && projecao.situacao !== "DENTRO_DO_LIMITE" && (
        <Text style={s.limiteTexto}>
          Projeção para o ano: {brl(projecao.faturamentoAnual)}
        </Text>
      )}
      {dados.situacao === "EXCESSO_ATE_20" && dados.valorEstimado !== null && (
        <Text style={s.limiteTexto}>
          DAS complementar estimado:{" "}
          <Text style={s.forte}>{brl(dados.valorEstimado)}</Text>
        </Text>
      )}
      {dados.situacao === "EXCESSO_ACIMA_20" && (
        <Text style={[s.limiteTexto, { color: c.vermelhaTxt }]}>
          Faturamento mais de 20% acima do limite. Procure um contador.
        </Text>
      )}
    </View>
  );
}

const useStyles = createThemedStyles((c) => ({
  screen: { flex: 1, backgroundColor: c.bg },
  content: { paddingBottom: Spacing.xxl },

  hero: { paddingHorizontal: Spacing.screenX, paddingTop: 22 },
  heroInfo: {
    fontFamily: Font.regular,
    fontSize: FontSize.lg,
    color: c.text,
    marginTop: Spacing.md,
    fontVariant: ["tabular-nums"],
  },
  forte: { fontFamily: Font.bold, color: c.text },
  estimado: {
    fontFamily: Font.regular,
    fontSize: FontSize.label,
    color: c.muted,
    marginTop: Spacing.xs,
  },
  atraso: {
    fontFamily: Font.medium,
    fontSize: FontSize.body,
    color: c.vermelhaTxt,
    marginTop: Spacing.lg,
  },
  acoes: { flexDirection: "row", gap: Spacing.sm, marginTop: Spacing.sm },
  secundario: {
    flex: 1,
    height: 48,
    borderRadius: Radius.button,
    borderWidth: 1,
    borderColor: c.rule,
    backgroundColor: c.surface,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    overflow: "hidden",
  },
  secundarioTexto: {
    fontFamily: Font.semibold,
    fontSize: FontSize.base,
    color: c.text,
  },

  sec: { marginTop: Spacing.section },
  secTitulo: { paddingHorizontal: Spacing.screenX, marginBottom: Spacing.xs },
  anoNav: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    backgroundColor: c.surface,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: c.rule,
  },
  anoBtn: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  anoNome: { fontFamily: Font.bold, fontSize: FontSize.xl, color: c.text },
  carregando: { paddingVertical: Spacing.xl, alignItems: "center" },
  vazio: {
    fontFamily: Font.regular,
    fontSize: FontSize.body,
    color: c.muted,
    paddingHorizontal: Spacing.screenX,
    paddingVertical: Spacing.row,
  },

  linha: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    paddingVertical: 12,
    marginHorizontal: Spacing.screenX,
    borderBottomWidth: 1,
    borderBottomColor: c.rule,
  },
  semBorda: { borderBottomWidth: 0 },
  linhaInfo: { flex: 1, minWidth: 0 },
  linhaTitulo: {
    fontFamily: Font.semibold,
    fontSize: FontSize.base,
    color: c.text,
    textTransform: "capitalize",
  },
  linhaMeta: {
    fontFamily: Font.regular,
    fontSize: FontSize.small,
    color: c.muted,
    marginTop: 2,
    fontVariant: ["tabular-nums"],
  },
  linhaLado: { alignItems: "flex-end", gap: 2 },
  linhaValor: {
    fontFamily: Font.regular,
    fontSize: FontSize.base,
    color: c.text,
    fontVariant: ["tabular-nums"],
  },
  linhaAcao: {
    minHeight: 28,
    minWidth: 72,
    alignItems: "flex-end",
    justifyContent: "center",
  },
  linhaAcaoTexto: {
    fontFamily: Font.semibold,
    fontSize: FontSize.small,
    color: c.muted,
  },

  limite: { paddingHorizontal: Spacing.screenX, gap: 6 },
  limiteTexto: {
    fontFamily: Font.regular,
    fontSize: FontSize.body,
    lineHeight: 20,
    color: c.text2,
    fontVariant: ["tabular-nums"],
  },
}));
