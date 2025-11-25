<?php
header('Content-Type: application/json; charset=utf-8');

// Lê o JSON enviado pelo javaScript
$entrada = json_decode(file_get_contents('php://input'), true);

if ($entrada === null) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'JSON inválido']);
    exit;
}


$entrada['searched_at'] = date('c'); // ex.: 2025-11-18T22:15:00-03:00

$arquivo = __DIR__ . '/history.json';

// Se o arquivo não existir, cria com um array vazio
if (!file_exists($arquivo)) {
    file_put_contents($arquivo, '[]');
}

// Lê o conteúdo atual do arquivo
$dados = json_decode(file_get_contents($arquivo), true);

if (!is_array($dados)) {
    $dados = [];
}

// Adiciona a nova entrada ao array
$dados[] = $entrada;

// Salva de volta no arquivo, formatado
file_put_contents(
    $arquivo,
    json_encode($dados, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)
);


echo json_encode(['status' => 'ok']);
