INSERT INTO
    permission (id, description)
VALUES
    (
        'user:list',
        'Permite ler informações dos usuários do banco.'
    ),
    (
        'user:own:list',
        'Permite ler as informações do próprio usuário.'
    ),
    (
        'user:upsert',
        'Permite criar e atualizar as informações de usuário do banco.'
    ),
    (
        'user:delete',
        'Permite deletar as informações de usuário do banco.'
    ),
    (
        'user:own:password:change',
        'Permite alterar a própria senha do usuário.'
    ),
    (
        'user:password:change',
        'Permite alterar a senha dos usuários do banco.'
    ),
    (
        'user:permission:list',
        'Permite ler as permissões dos usuários do banco.'
    ),
    (
        'user:own:permission:list',
        'Permite ler as permissões do próprio usuário.'
    ),
    (
        'user:own:permission:upsert',
        'Permite editar permissões ao próprio usuário.'
    ),
    (
        'user:permission:upsert',
        'Permite editar permissões aos usuários do banco.'
    );