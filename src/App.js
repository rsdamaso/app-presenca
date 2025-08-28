import React, { useState } from 'react';
import { Users, UserPlus, Volume2, VolumeX, BarChart3, Clock, UserCheck, Download, RotateCcw } from 'lucide-react';
import * as XLSX from 'xlsx';
import './App.css';

function App() {
  const [attendees, setAttendees] = useState([]);
  const [currentName, setCurrentName] = useState('');
  const [currentType, setCurrentType] = useState('ouvinte');
  const [meetingStarted, setMeetingStarted] = useState(false);
  const [meetingName, setMeetingName] = useState('');
  const [startTime, setStartTime] = useState(null);

  const startMeeting = () => {
    if (meetingName.trim()) {
      setMeetingStarted(true);
      setStartTime(new Date().toLocaleString('pt-BR'));
    }
  };

  const addAttendee = () => {
    if (currentName.trim()) {
      const newAttendee = {
        id: Date.now(),
        name: currentName.trim(),
        type: currentType,
        timestamp: new Date().toLocaleString('pt-BR')
      };
      setAttendees([...attendees, newAttendee]);
      setCurrentName('');
    }
  };

  const removeAttendee = (id) => {
    setAttendees(attendees.filter(attendee => attendee.id !== id));
  };

  const resetMeeting = () => {
    setAttendees([]);
    setMeetingStarted(false);
    setMeetingName('');
    setStartTime(null);
    setCurrentName('');
  };

  const exportData = () => {
    // Preparar dados para Excel
    const dados = [
      ['RELATÓRIO DE PRESENÇA'],
      [''],
      ['Reunião:', meetingName],
      ['Data/Hora de Início:', startTime],
      ['Total de Participantes:', attendees.length],
      ['Surdo(a)s:', surdos.length],
      ['Ouvintes:', attendees.length - surdos.length],
      ['Gerado em:', new Date().toLocaleString('pt-BR')],
      [''],
      ['LISTA DE PARTICIPANTES'],
      ['Nome', 'Tipo', 'Horário de Chegada'],
    ];

    // Adicionar participantes
    attendees.forEach(attendee => {
      dados.push([
        attendee.name,
        attendee.type === 'surdo' ? 'Surdo(a)' : 'Ouvinte',
        attendee.timestamp
      ]);
    });

    // Criar worksheet
    const ws = XLSX.utils.aoa_to_sheet(dados);
    
    // Ajustar largura das colunas
    ws['!cols'] = [
      { width: 30 }, // Nome
      { width: 15 }, // Tipo  
      { width: 20 }  // Horário
    ];

    // Criar workbook
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Presença');

    // Gerar e baixar arquivo
    const nomeArquivo = `Presenca_${meetingName.replace(/\s+/g, '_')}_${new Date().toLocaleDateString('pt-BR').replace(/\//g, '-')}.xlsx`;
    XLSX.writeFile(wb, nomeArquivo);
  };

  const ouvintes = attendees.filter(a => a.type === 'ouvinte');
  const surdos = attendees.filter(a => a.type === 'surdo');

  // Tela inicial para configurar reunião
  if (!meetingStarted) {
    return (
      <div className="app">
        <div className="container-inicial">
          <div className="card-inicial">
            <div className="header-inicial">
              <Users size={64} className="icon-principal" />
              <h1>LS Santana</h1>
              <p>Controle de Presença</p>
            </div>
            
            <div className="form-inicial">
              <div className="input-group">
                <label>Selecione reunião de:</label>
                <div className="reuniao-buttons">
                  <button
                    onClick={() => setMeetingName('Reunião de meio de semana')}
                    className={meetingName === 'Reunião de meio de semana' ? 'ativo' : ''}
                  >
                    <div className="titulo">Meio de semana</div>
                  </button>
                  <button
                    onClick={() => setMeetingName('Reunião de fim de semana')}
                    className={meetingName === 'Reunião de fim de semana' ? 'ativo' : ''}
                  >
                    <div className="titulo">Fim de semana</div>
                  </button>
                </div>
              </div>
              
              <button
                onClick={startMeeting}
                disabled={!meetingName.trim()}
                className="btn-iniciar"
              >
                Iniciar
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Tela principal da reunião
  return (
    <div className="app">
      <div className="container-principal">
        {/* Header da reunião */}
        <div className="card header-reuniao">
          <div className="info-reuniao">
            <h1>{meetingName}</h1>
            <p>
              <Clock size={16} />
              Iniciado em: {startTime}
            </p>
          </div>
          <div className="acoes-reuniao">
            <button onClick={exportData} className="btn-exportar">
              <Download size={16} />
              Exportar
            </button>
            <button onClick={resetMeeting} className="btn-finalizar">
              <RotateCcw size={16} />
              Finalizar
            </button>
          </div>
        </div>

        <div className="grid-principal">
          {/* Formulário de Check-in */}
          <div className="card">
            <h2>
              <UserPlus size={20} />
              Presença
            </h2>
            
            <div className="form-checkin">
              <div className="input-group">
                <label>Nome</label>
                <input
                  type="text"
                  value={currentName}
                  onChange={(e) => setCurrentName(e.target.value)}
                  placeholder="Digite nome da pessoa"
                  onKeyPress={(e) => e.key === 'Enter' && addAttendee()}
                />
              </div>
              
              <div className="input-group">
                <label>Selecione:</label>
                <div className="tipo-buttons">
                  <button
                    onClick={() => setCurrentType('ouvinte')}
                    className={currentType === 'ouvinte' ? 'ativo' : ''}
                  >
                    <Volume2 size={20} />
                    <span>Ouvinte</span>
                  </button>
                  <button
                    onClick={() => setCurrentType('surdo')}
                    className={currentType === 'surdo' ? 'ativo' : ''}
                  >
                    <VolumeX size={20} />
                    <span>Surdo(a)</span>
                  </button>
                </div>
              </div>
              
              <button
                onClick={addAttendee}
                disabled={!currentName.trim()}
                className="btn-confirmar"
              >
                <UserCheck size={16} />
                Confirmar Presença
              </button>
            </div>
          </div>

          {/* Resumo e Lista */}
          <div className="card">
            <h2>
              <BarChart3 size={20} />
              Contagem
            </h2>
            
            {/* Estatísticas */}
            <div className="estatisticas">
              <div className="stat total">
                <div className="numero">{attendees.length}</div>
                <div className="label">Total</div>
              </div>
              <div className="stat surdos">
                <div className="numero">{surdos.length}</div>
                <div className="label">Surdos</div>
              </div>
            </div>
            
            {/* Lista de Participantes */}
            <div className="lista-participantes">
              <h3>Participantes:</h3>
              {attendees.length === 0 ? (
                <p className="vazio">Nenhum participante ainda</p>
              ) : (
                <div className="participantes">
                  {attendees.map((attendee) => (
                    <div key={attendee.id} className="participante">
                      <div className="info-participante">
                        {attendee.type === 'ouvinte' ? (
                          <Volume2 size={16} className="icon-ouvinte" />
                        ) : (
                          <VolumeX size={16} className="icon-surdo" />
                        )}
                        <div>
                          <div className="nome">{attendee.name}</div>
                          <div className="horario">{attendee.timestamp}</div>
                        </div>
                      </div>
                      <button
                        onClick={() => removeAttendee(attendee.id)}
                        className="btn-remover"
                      >
                        Remover
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
