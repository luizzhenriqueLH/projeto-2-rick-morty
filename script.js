// Seleciona os elementos do HTML que vamos usar
const filterForm = document.getElementById('filter-form');
const nameInput = document.getElementById('name-input');
const statusSelect = document.getElementById('status-select');
const statusMessage = document.getElementById('status-message');
const charactersGrid = document.getElementById('characters-grid');

const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const pageInfo = document.getElementById('page-info');

// Variáveis de controle da paginação e dos filtros
let currentPage = 1;
let totalPages = 1;
let currentName = '';
let currentStatus = '';

// Traduz o status vindo em inglês da API para português
function translateStatus(status) {
    if (status === 'Alive') return 'Vivo';
    if (status === 'Dead') return 'Morto';
    return 'Desconhecido';
}

// Retorna a classe CSS correta para a bolinha colorida de status
function getStatusClass(status) {
    if (status === 'Alive') return 'status-alive';
    if (status === 'Dead') return 'status-dead';
    return 'status-unknown';
}

/**
 * Função assíncrona que busca os personagens na The Rick and Morty API
 */
async function fetchCharacters() {
    statusMessage.textContent = 'Carregando personagens...';
    charactersGrid.innerHTML = '';

    // Monta a URL com os parâmetros de busca (página, nome e status)
    const params = new URLSearchParams();
    params.append('page', currentPage);
    if (currentName) params.append('name', currentName);
    if (currentStatus) params.append('status', currentStatus);

    const url = `https://rickandmortyapi.com/api/character?${params.toString()}`;

    try {
        // Faz a requisição HTTP para a API
        const response = await fetch(url);

        // A API retorna erro 404 quando nenhum personagem combina com o filtro
        if (!response.ok) {
            throw new Error('Nenhum personagem encontrado com esse filtro.');
        }

        // Converte a resposta para JSON
        const data = await response.json();

        // Atualiza o total de páginas disponíveis para esse filtro
        totalPages = data.info.pages;

        // Renderiza os personagens na grade
        renderCharacters(data.results);
        statusMessage.textContent = '';

    } catch (error) {
        statusMessage.textContent = error.message || 'Erro ao carregar dados da API.';
        totalPages = 1;
    }

    // Atualiza os botões e o texto da paginação
    updatePagination();
}

/**
 * Cria os cartões HTML para cada personagem recebido da API
 * @param {Array} characters - Lista de personagens
 */
function renderCharacters(characters) {
    charactersGrid.innerHTML = '';

    characters.forEach((character) => {
        // Cria o elemento do cartão
        const card = document.createElement('article');
        card.classList.add('character-card');

        const statusClass = getStatusClass(character.status);
        const statusText = translateStatus(character.status);

        card.innerHTML = `
            <img src="${character.image}" alt="Foto de ${character.name}">
            <div class="card-info">
                <h2>${character.name}</h2>
                <p class="card-detail">
                    <span class="status-dot ${statusClass}"></span>
                    ${statusText} - ${character.species}
                </p>
                <p class="card-detail">
                    <strong>Origem:</strong> ${character.origin.name}
                </p>
            </div>
        `;

        charactersGrid.appendChild(card);
    });
}

// Atualiza o estado dos botões Anterior/Próxima
function updatePagination() {
    pageInfo.textContent = `Página ${currentPage} de ${totalPages}`;
    prevBtn.disabled = currentPage <= 1;
    nextBtn.disabled = currentPage >= totalPages;
}

// Evento de envio do formulário de filtro
filterForm.addEventListener('submit', (event) => {
    event.preventDefault(); // Evita recarregar a página
    currentName = nameInput.value.trim();
    currentStatus = statusSelect.value;
    currentPage = 1; // Volta para a primeira página ao aplicar um novo filtro
    fetchCharacters();
});

// Eventos dos botões de paginação
prevBtn.addEventListener('click', () => {
    if (currentPage > 1) {
        currentPage--;
        fetchCharacters();
    }
});

nextBtn.addEventListener('click', () => {
    if (currentPage < totalPages) {
        currentPage++;
        fetchCharacters();
    }
});

// Carrega a primeira página automaticamente ao abrir o site
fetchCharacters();