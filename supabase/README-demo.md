O arquivo seed.sql contém APENAS dados fictícios de demonstração (is_demo = true).
Não aplique em produção. Para remover a demonstração de um banco:
  delete from posts where is_demo; delete from events where is_demo; delete from communiques where is_demo;
  delete from churches where is_demo;
