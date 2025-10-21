// Variáveis globais
let premios = ['$10', 'ZERO', '$2', '$50', '$1', '$5', '$20', 'JACKPOT', '$15', '$100', '$1', '$500'];
let rotationDuration = 4;
let ledAtivo = true;
let isSpinning = false;

document.addEventListener('DOMContentLoaded', function() {
    const girarButton = document.getElementById('girar');
    const roletaPersonalizada = document.querySelector('.roleta-personalizada');
    const popupGanho = document.querySelector('.popupganho');
    const overlay = document.querySelector('.overlay');
    const audio = document.getElementById('myAudio');
    const premioGanho = document.getElementById('premio-ganho');
    const premioSelecionado = document.getElementById('premio-selecionado');
    const botaoPersonalizar = document.querySelector('.botao-personalizar');
    const botaoConfig = document.querySelector('.botao-config');
    const ledFrame = document.querySelector('.led-frame');

    // Verificar se os elementos existem
    if (!girarButton || !roletaPersonalizada) {
        console.error('Elementos da roleta não encontrados!');
        return;
    }

    // Configurar volume do áudio
    if (audio) {
        audio.volume = 0.3;
    }

    // Event listeners
    girarButton.addEventListener('click', girarRoleta);
    
    if (botaoPersonalizar) {
        botaoPersonalizar.addEventListener('click', () => abrirModal('modal-premios'));
    }
    if (botaoConfig) {
        botaoConfig.addEventListener('click', () => abrirModal('modal-config'));
    }

    // Configurar controle de volume
    const volumeSlider = document.getElementById('volume-musica');
    const volumeValue = document.getElementById('volume-value');
    
    if (volumeSlider && volumeValue) {
        volumeSlider.addEventListener('input', function() {
            const volume = this.value / 100;
            if (audio) {
                audio.volume = volume;
            }
            volumeValue.textContent = this.value + '%';
        });
    }

    // Função para girar a roleta
    function girarRoleta() {
        if (isSpinning) return;
        
        isSpinning = true;
        
        // Desabilitar botão durante a rotação
        girarButton.disabled = true;
        girarButton.textContent = '🎯 GIRANDO...';

        // Tocar som
        if (audio) {
            audio.play().catch(e => console.log('Erro ao tocar áudio:', e));
        }

        // Parâmetros da rotação
        const rotationDegrees = 3600 + (Math.random() * 360);
        const easingFunction = 'cubic-bezier(0.08, -0.2, 0.1, 1.05)';

        // Aplicar rotação
        roletaPersonalizada.style.transition = `transform ${rotationDuration}s ${easingFunction}`;
        roletaPersonalizada.style.transform = `translate(-50%, -50%) rotate(${rotationDegrees}deg)`;

        // Calcular prêmio baseado na rotação final - ponteiro das 12h
        const normalizedRotation = ((rotationDegrees % 360) + 360) % 360;
        const premioIndex = Math.floor(normalizedRotation / 30);
        const premioEscolhido = premios[premioIndex] || premios[0];

        console.log('Prêmio sorteado:', premioEscolhido, 'Índice:', premioIndex, 'Rotação:', normalizedRotation);

        // Após a rotação terminar
        setTimeout(function() {
            // Mostrar overlay e popup
            if (overlay) overlay.style.display = 'block';
            if (popupGanho) popupGanho.style.display = 'block';
            if (premioGanho) premioGanho.textContent = premioEscolhido;
            if (premioSelecionado) premioSelecionado.textContent = `PRÊMIO: ${premioEscolhido}`;

            // Disparar confetes
            if (typeof confetti === 'function') {
                confetti({
                    particleCount: 100,
                    spread: 70,
                    origin: { y: 0.6 }
                });
            }

            // Parar áudio
            if (audio) {
                audio.pause();
                audio.currentTime = 0;
            }

            // Reabilitar botão
            girarButton.disabled = false;
            girarButton.textContent = '🎯 GIRAR NOVAMENTE';
            isSpinning = false;
        }, rotationDuration * 1000);
    }

    // Função para fechar popup
    window.fecharPopup = function() {
        if (popupGanho) popupGanho.style.display = 'none';
        if (overlay) overlay.style.display = 'none';
        
        // Resetar roleta
        roletaPersonalizada.style.transition = 'none';
        roletaPersonalizada.style.transform = 'translate(-50%, -50%) rotate(0deg)';
        
        // Resetar botão
        girarButton.textContent = '🎯 GIRAR ROLETA';
        isSpinning = false;
    };

    // Função para abrir modal
    window.abrirModal = function(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'block';
        }
    };

    // Função para fechar modal
    window.fecharModal = function(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'none';
        }
    };

    // Função para salvar prêmios
    window.salvarPremios = function() {
        let hasError = false;
        const premiosAtualizados = [];
        
        for (let i = 1; i <= 12; i++) {
            const input = document.getElementById(`premio${i}`);
            if (input) {
                const valor = input.value.trim();
                if (valor === '') {
                    alert(`Por favor, preencha o prêmio ${i}!`);
                    hasError = true;
                    break;
                }
                premiosAtualizados.push(valor);
            }
        }
        
        if (!hasError) {
            // Atualizar array de prêmios
            premios = [...premiosAtualizados];
            
            // Atualizar o texto na roleta
            for (let i = 1; i <= 12; i++) {
                const premioTexto = document.querySelector(`.premio-${i}`);
                if (premioTexto) {
                    premioTexto.textContent = premios[i - 1];
                }
            }
            
            fecharModal('modal-premios');
            alert('Prêmios salvos com sucesso!');
        }
    };

    // Função para salvar configurações
    window.salvarConfiguracoes = function() {
        // Salvar velocidade
        const velocidadeSelect = document.getElementById('velocidade-roleta');
        if (velocidadeSelect) {
            rotationDuration = parseInt(velocidadeSelect.value);
        }
        
        // Salvar LED
        const ledSelect = document.getElementById('led-frame');
        if (ledSelect && ledFrame) {
            ledAtivo = ledSelect.value === 'true';
            ledFrame.style.display = ledAtivo ? 'block' : 'none';
        }
        
        // Salvar título
        const tituloInput = document.getElementById('titulo-sorteio');
        const tituloSorteio = document.querySelector('.titulo-sorteio');
        if (tituloInput && tituloSorteio) {
            tituloSorteio.textContent = tituloInput.value;
        }
        
        fecharModal('modal-config');
        alert('Configurações salvas com sucesso!');
    };

    // Fechar popup clicando no overlay
    if (overlay) {
        overlay.addEventListener('click', fecharPopup);
    }

    // Prevenir scroll ao clicar nos botões
    document.querySelectorAll('button').forEach(button => {
        button.addEventListener('click', function(event) {
            event.preventDefault();
        });
    });

    // Fechar modais clicando fora
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                this.style.display = 'none';
            }
        });
    });

    // Função para pré-visualizar prêmios
    window.previsualizarPremios = function() {
        for (let i = 1; i <= 12; i++) {
            const input = document.getElementById(`premio${i}`);
            const premioTexto = document.querySelector(`.premio-${i}`);
            if (input && premioTexto) {
                const valor = input.value.trim();
                premioTexto.textContent = valor || `Prêmio ${i}`;
            }
        }
    };

    // Adicionar event listeners para pré-visualização em tempo real
    for (let i = 1; i <= 12; i++) {
        const input = document.getElementById(`premio${i}`);
        if (input) {
            input.addEventListener('input', previsualizarPremios);
        }
    }
});
