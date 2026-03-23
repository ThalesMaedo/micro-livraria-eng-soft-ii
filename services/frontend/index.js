const productModal = document.getElementById('product-modal');

function openProductModal(book) {
    document.getElementById('modal-title').textContent = book.name;
    document.getElementById('modal-image').src = book.photo;
    document.getElementById('modal-author').textContent = book.author;
    document.getElementById('modal-price').textContent = `R$ ${book.price.toFixed(2)}`;
    document.getElementById('modal-quantity').textContent = book.quantity;
    document.getElementById('modal-product-id').textContent = `ID do Produto: #00${book.id}`;
    
    productModal.classList.add('is-active');
}

function closeProductModal() {
    productModal.classList.remove('is-active');
}

function showBookDetails(id) {
    fetch(`http://localhost:3000/product/${id}`)
        .then(res => res.ok ? res.json() : Promise.reject(res.statusText))
        .then(book => openProductModal(book))
        .catch(err => {
            console.error(err);
            swal("Erro", "Não foi possível carregar os detalhes.", "error");
        });
}

function newBook(book) {
    const div = document.createElement('div');
    div.className = 'column is-4';
    div.innerHTML = `
        <div class="card is-shady">
            <div class="card-image">
                <figure class="image is-4by3">
                    <img
                        src="${book.photo}"
                        alt="${book.name}"
                        class="modal-button"
                        data-id="${book.id}" 
                        style="cursor: pointer;"
                    />
                </figure>
            </div>
            <div class="card-content">
                <div class="content book" data-id="${book.id}">
                    <div class="book-meta">
                        <p class="is-size-4">R$${book.price.toFixed(2)}</p>
                        <p class="is-size-6">Disponível: ${book.quantity}</p>
                        <h4 class="is-size-3 title" style="cursor: pointer;" onclick="showBookDetails(${book.id})">${book.name}</h4>
                        <p class="subtitle">${book.author}</p>
                    </div>
                    <div class="field has-addons">
                        <div class="control is-expanded">
                            <input class="input" type="text" placeholder="Digite o CEP" />
                        </div>
                        <div class="control">
                            <a class="button button-shipping is-info" data-id="${book.id}"> Frete </a>
                        </div>
                    </div>
                    <button class="button button-buy is-success is-fullwidth">Comprar</button>
                </div>
            </div>
        </div>`;
    return div;
}

function calculateShipping(id, cep) {
    fetch(`http://localhost:3000/shipping/${cep}`)
        .then(res => res.ok ? res.json() : Promise.reject(res.statusText))
        .then(data => swal('Frete', `O frete é: R$${data.value.toFixed(2)}`, 'success'))
        .catch(() => swal('Erro', 'Erro ao consultar frete', 'error'));
}

document.addEventListener('DOMContentLoaded', function () {
    const booksContainer = document.querySelector('.books');

    fetch('http://localhost:3000/products')
        .then(res => res.ok ? res.json() : Promise.reject(res.statusText))
        .then(data => {
            if (data) {
                data.forEach(book => booksContainer.appendChild(newBook(book)));

                document.querySelectorAll('.modal-button').forEach(img => {
                    img.addEventListener('click', (e) => showBookDetails(e.target.dataset.id));
                });

                document.querySelectorAll('.button-shipping').forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        const id = e.target.dataset.id;
                        const cep = document.querySelector(`.book[data-id="${id}"] input`).value;
                        if(cep) calculateShipping(id, cep);
                        else swal("Aviso", "Digite um CEP", "warning");
                    });
                });

                document.querySelectorAll('.button-buy').forEach(btn => {
                    btn.addEventListener('click', () => swal('Sucesso', 'Sua compra foi realizada!', 'success'));
                });
            }
        })
        .catch(() => swal('Erro', 'Erro ao listar os produtos', 'error'));

    document.getElementById('modal-close-head').onclick = closeProductModal;
    document.getElementById('modal-close-foot').onclick = closeProductModal;
    document.querySelector('.modal-background').onclick = closeProductModal;
    document.getElementById('modal-buy-inside').onclick = () => {
        closeProductModal();
        swal('Sucesso', 'Compra realizada pelo modal!', 'success');
    };
});