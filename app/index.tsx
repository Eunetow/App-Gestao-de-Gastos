// app/index.tsx

import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation, useRouter } from 'expo-router';
import React, { useEffect, useLayoutEffect, useState } from 'react';
import {
  FlatList,
  Keyboard,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View
} from 'react-native';
import { PieChart } from 'react-native-gifted-charts';
import { useTheme } from './ThemeContext';


type Gasto = { id: string; descricao: string; valor: number; categoria: string; data: string; };

// IndexScreen
export default function IndexScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const navigation = useNavigation();
  
  const pieData = [
      { value: 800, color: '#f00', text: '800', label: 'Alimentação' }, 
    ];


  useLayoutEffect(() => {
    navigation.setOptions({
      title: 'Meus Gastos',
      headerTintColor: theme.text,
      headerStyle: {
        backgroundColor: theme.background
      },
      headerLeft: () => (
        // botão de configuraçao
        <TouchableOpacity
          onPress={() => router.push('/settings')}
          style={{
            marginLeft: 10,
            paddingRight: 10,
          }}
          >
          <Text style={{ fontSize: 30, color: theme.primary }}>
            ⚙
          </Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation, router, theme]);




  const [gastos, setGastos] = useState<Gasto[]>([]);
  const [modalVisivel, setModalVisivel] = useState(false);
  const [descricao, setDescricao] = useState('');
  const [valor, setValor] = useState('');
  const [categoria, setCategoria] = useState('');
  const [data, setData] = useState(new Date());
  const [mostrarDatePicker, setMostrarDatePicker] = useState(false);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [isCategoryModalVisible, setIsCategoryModalVisible] = useState(false);
  const categoriasDisponiveis = [
    'Gastos Fixos', 
    'Transporte', 
    'Lazer', 
    'Cartão', 
    'Outros'
];

  useEffect(() => { carregarGastos(); }, []);

  async function carregarGastos() {
    const json = await AsyncStorage.getItem('@gastos');
    if (json) setGastos(JSON.parse(json));
  }

  async function salvarNoStorage(novos: Gasto[]) {
    await AsyncStorage.setItem('@gastos', JSON.stringify(novos));
  }

  function salvarGasto() {
    if (!descricao || !valor) return;
    let novos: Gasto[];
    if (editandoId) {
      novos = gastos.map(g =>
        g.id === editandoId ? { ...g, descricao, valor: parseFloat(valor), categoria, data: data.toISOString() } : g
      );
    } else {
      novos = [...gastos, { id: Date.now().toString(), descricao, valor: parseFloat(valor), categoria, data: data.toISOString() }];
    }
    setGastos(novos);
    salvarNoStorage(novos);
    fecharModal();
  }

  function excluirGasto() {
    if (!editandoId) return;
    const novos = gastos.filter(g => g.id !== editandoId);
    setGastos(novos);
    salvarNoStorage(novos);
    fecharModal();
  }

  function fecharModal() {
    setDescricao('');
    setValor('');
    setCategoria('');
    setData(new Date());
    setEditandoId(null);
    setModalVisivel(false);
    setMostrarDatePicker(false);
  }

  const handleCategoryPress = () => {
    setIsCategoryModalVisible(true);
   };
  const selectCategory = (cat: string) => {
    setCategoria(cat);
    setIsCategoryModalVisible(false);
   };
  const mesAtual = new Date().getMonth();
  const anoAtual = new Date().getFullYear();
  const gastosFiltrados = gastos.filter(g => {
    const d = new Date(g.data);
    return d.getMonth() === mesAtual && d.getFullYear() === anoAtual;
  });
  const total = gastosFiltrados.reduce((s, g) => s + g.valor, 0);
  const totalMes = gastosFiltrados.reduce((sum, item) => sum + item.valor, 0);

  const categorias = [...new Set(gastosFiltrados.map(g => g.categoria))];
  // CÓDIGO DO DADOS GRÁFICO
  const dadosGrafico = categorias.map((cat, i) => {
    const soma = gastosFiltrados 
              .filter(g => g.categoria === cat)
              .reduce((s, gasto) => s + gasto.valor, 0);
    const cores = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF'];
    const porcentagem = totalMes > 0 ? (soma / totalMes) * 100 : 0;
    return {
        value: soma,          
        label: cat,        
        color: cores[i % cores.length],
        text: `${porcentagem.toFixed(0)}%`,
        legendFontColor: theme.text, 
        legendFontSize: 14 
     };
  });

  return (
      <View style={{ flex: 1, backgroundColor: theme.background }}>
      <FlatList
        data={gastosFiltrados}
        keyExtractor={item => item.id}
        ListHeaderComponent={
          <View>
            <Text style={[styles.titulo, { color: theme.primary }]}>Meus Gastos (Mês Atual)</Text>
            <Text style={[styles.total, { color: theme.accent }]}>Total do mês: R$ {total}</Text>
            {dadosGrafico.length > 0 && (
              <View style={[styles.chartCard, { backgroundColor: theme.card }]}>
                <Text style={[styles.subtitulo, { color: theme.text }]}>Distribuição por Categoria</Text>
                <View style={styles.chartContent}>
                <PieChart
                  data={dadosGrafico}
                  donut
                  sectionAutoFocus
                  radius={80} // tamanho das laterais do grafico
                  innerRadius={0} // tamanho do centro do grafico
                  showText
                    textSize={12}
                    textColor='white'
                    showTextBackground={false}

                  centerLabelComponent={() => {  
                    return(
                    <View style={{ justifyContent: 'center', alignItems: 'center', backgroundColor: 'transparent' }}>
                    <Text style={{ fontSize: 12, color: theme.text }}>Total</Text>

                 </View>
               );
             }}
           />

              <View style={styles.legendContainer}>
                {dadosGrafico.map((item) => (
                  <View key={item.label} style={styles.legendItem}>
                    <View style={[
                      styles.legendColorBox,
                      { backgroundColor: item.color }
                     ]} />

                     <Text style={[styles.legendText, { color: theme.text }]}>
                      {item.label}
                   </Text>
                </View>
              ))}
           </View>
         </View> 
      </View>
     )}
    </View>
  }
        
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => {
            setDescricao(item.descricao.toString());
            setValor(item.valor.toString());
            setCategoria(item.categoria);
            setData(new Date(item.data));
            setEditandoId(item.id.toString());
            setModalVisivel(true);
          }}>
            <View style={[styles.card, { backgroundColor: theme.card }]}>
              <Text style={[styles.cardTitulo, { color: theme.text }]}>{item.descricao}</Text>
              <Text style={[styles.cardValor, { color: theme.primary }]}>
                R$ {item.valor}
                </Text>
              <Text style={[styles.cardCategoria, { color: theme.text }]}>
                {item.categoria} • {new Date(item.data).toLocaleDateString('pt-BR')}
              </Text>
            </View>
          </TouchableOpacity>
        )}
        ListFooterComponent={<View style={{ height: 100 }} />}
      />

      <TouchableOpacity style={[styles.fab, { backgroundColor: theme.primary }]} onPress={() => setModalVisivel(true)}>
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>

      <Modal visible={modalVisivel} animationType="slide">
        {/* TouchableWithoutFeedback */}
        <TouchableWithoutFeedback onPress={() => Keyboard.dismiss()}>         
        <View style={[styles.modal, { backgroundColor: theme.background }]}>
          <Text style={[styles.modalTitulo, { color: theme.primary }]}>{editandoId ? 'Editar Gasto' : 'Novo Gasto'}</Text>

          <TextInput
            placeholder="Descrição"
            placeholderTextColor={theme.hint}
            style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
            value={descricao}
            onChangeText={setDescricao}
          />
          <TextInput
            placeholder="Valor"
            placeholderTextColor={theme.hint}
            style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
            keyboardType="numeric"
            value={valor}
            onChangeText={setValor}
          />

          <TouchableOpacity
          style={[
             styles.input,
             styles.categorySelectButton,
            {
             backgroundColor: theme.card,
             borderColor: theme.border

            }
          ]}
          onPress={handleCategoryPress}
          >
             <Text style={[styles.categoryText, { color: categoria ? theme.text : theme.hint }]}>
              {categoria || 'Selecione a Categoria'} 
             </Text>
          </TouchableOpacity>

           <Modal
            animationType="fade"
            transparent={true}
            visible={isCategoryModalVisible} // Visibilidade controlada!
            onRequestClose={() => setIsCategoryModalVisible(false)}
         >
          <View style={styles.modalBackground}>
             <View style={[styles.categoryModal, { backgroundColor: theme.card }]}>
              <Text style={[styles.modalTitulo, { color: theme.primary }]}>Selecione a Categoria</Text>

              {categoriasDisponiveis.map((cat) => (
               <TouchableOpacity
               key={cat}
               style={styles.categoryOption}
               onPress={() => selectCategory(cat)}
            >
              <Text style={[styles.categoryOptionText, { color: theme.text }]}>
                {cat}
              </Text>
               {categoria === cat && <Text style={{ color: theme.primary }}>✓</Text>}
           </TouchableOpacity>             
        ))}

           <TouchableOpacity onPress={() => setIsCategoryModalVisible(false)}>
            <Text style={{ color: theme.text, textAlign: 'center', marginTop: 15, fontSize: 16 }}>
              Fechar
            </Text>
           </TouchableOpacity>
          </View>
         </View>
       </Modal> 

          <TouchableOpacity onPress={() => setMostrarDatePicker(true)}>
            <Text style={{ color: theme.primary, textAlign: 'center', marginBottom: 10 }}>Escolher Data</Text>
          </TouchableOpacity>

          <Text style={{ marginBottom: 15, textAlign: 'center', color: theme.text }}>
            Data: {data.toLocaleDateString('pt-BR')}
          </Text>

          {mostrarDatePicker && (
            <DateTimePicker
              value={data}
              mode="date"
              display="default"
              onChange={(event, selectedDate) => {
                setMostrarDatePicker(false);
                if (selectedDate) setData(selectedDate);
              }}
            />
          )}


          <View style={styles.modalButtons}>
            <TouchableOpacity onPress={salvarGasto}>
              <Text style={{ color: theme.primary, textAlign: 'center', marginVertical: 8 }}>Salvar</Text>
            </TouchableOpacity>

            {editandoId && (
              <TouchableOpacity onPress={excluirGasto}>
                <Text style={{ color: 'red', textAlign: 'center', marginVertical: 8 }}>Excluir</Text>
              </TouchableOpacity>
            )}


            <TouchableOpacity onPress={fecharModal}>
              <Text style={{ color: theme.text, textAlign: 'center', marginVertical: 8 }}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
       </TouchableWithoutFeedback>
     </Modal>
   </View>
 );
}

const styles = StyleSheet.create({

  chartContent: {
        flexDirection: 'row', // Coloca os filhos (Gráfico e Legenda) em linha
        justifyContent: 'space-around', // Distribui o espaço entre eles
        alignItems: 'center', // Alinha verticalmente ao centro
        padding: 10,
        flex: 1,
},
   
     container: { 
      flex: 1, 
},

    legendContainer: {
        // flexDirection: 'row', <-- REMOVA OU COMENTE ESSA LINHA para deixar itens em COLUNA na legenda
        flexDirection: 'column', // itens da legenda em coluna
        flexWrap: 'nowrap',
        justifyContent: 'center', // Centraliza os itens verticalmente
},

    legendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 4, // Espaço entre os itens da legenda
        marginHorizontal: 0,
},

    legendColorBox: {
        width: 12,    // Dê um tamanho visível
        height: 12,   // Dê um tamanho visível
        borderRadius: 3, // Opcional: para cantos levemente arredondados
        marginRight: 6,  // Espaçamento entre o quadrado e o texto
},

    titulo: { 
        fontSize: 28, // Era 24, aumentamos
        fontWeight: 'bold', 
        marginVertical: 12, 
        textAlign: 'center' 
},
     
     subtitulo: { 
        fontSize: 20, // Era 18, aumentamos
        fontWeight: '600', 
        marginBottom: 12, 
        textAlign: 'center'
},

     total: { 
        fontSize: 22, // Era 20, aumentamos para destaque
        fontWeight: 'bold', 
        textAlign: 'center', 
        marginBottom: 12 
},

  chartCard: {
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 8,
    minHeight: 250,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
},

  card: {
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
    marginHorizontal: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
},

  cardTitulo: { fontSize: 18, fontWeight: '600', marginBottom: 6 },
  cardValor: { fontSize: 16, fontWeight: 'bold', marginBottom: 6 },
  cardCategoria: { fontSize: 14 },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
 },

  categorySelectButton: {
    justifyContent: 'center',
    minHeight: 50,
},

categoryText: {
    fontSize: 16,
},

 legendText: {
  fontSize: 14,
  marginLeft: 4,
  flexShrink: 1,
}, 

modalBackground: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)', // Fundo escurecido
},

categoryModal: {
    width: '80%',
    borderRadius: 10,
    padding: 20,
    elevation: 10,
},

categoryOption: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee', 
    flexDirection: 'row',
    justifyContent: 'space-between',
},

categoryOptionText: {
    fontSize: 16,
},
  fabText: { fontSize: 28, color: '#fff', marginBottom: 2 },
  modal: { flex: 1, justifyContent: 'center', padding: 20 },
  modalTitulo: { fontSize: 22, fontWeight: '700', textAlign: 'center', marginBottom: 16 },
  input: { borderWidth: 1, padding: 12, marginBottom: 15, borderRadius: 10, fontSize: 16 },
  pickerContainer: { borderWidth: 1, borderRadius: 10, marginBottom: 15, overflow: 'hidden' },
  modalButtons: { marginTop: 10 },
});