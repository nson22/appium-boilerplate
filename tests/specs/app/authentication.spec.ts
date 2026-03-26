import authScreen from "../../screenobjects/authentication.screen.js";
import {
    provisionNewUser,
    generateValidCpf,
} from "../../api/provisioning.api.js";
import type { ProvisionedUser } from "../../api/provisioning.api.js";

const APP_PACKAGE = process.env.APP_PACKAGE || "com.ziyouplus.debug";
const APP_USER_EMAIL =
    process.env.APP_USER_EMAIL || "nilson.silva@ziyou.com.br";
const APP_USER_PASSWORD = process.env.APP_USER_PASSWORD || "test123";

describe("Autenticação", () => {
    beforeEach(async () => {
        // Reinicia o app com estado limpo antes de cada teste
        await driver.terminateApp(APP_PACKAGE);
        await driver.activateApp(APP_PACKAGE);
    });

    it("TC-1 Login com credenciais válidas", async () => {
        // Verifica se o botão com resource-id btnAppBarLogin está visível
        await authScreen.waitForLoginAppBarButtonVisible();

        // Clica no botão com resource-id btnAppBarLogin
        await authScreen.tapLoginAppBarButton();

        // Verifica se o campo de e-mail com resource-id userEmail está visível
        await authScreen.waitForEmailInputVisible();

        // Clica, limpa e preenche o e-mail no campo userEmail
        await authScreen.setEmail(APP_USER_EMAIL);

        // Verifica se o campo de senha com resource-id userPassword está visível
        await authScreen.waitForPasswordInputVisible();

        // Clica, limpa e preenche a senha no campo userPassword
        await authScreen.setPassword(APP_USER_PASSWORD);

        // Verifica se o botão de login com resource-id btnLogin está visível
        await authScreen.waitForLoginButtonVisible();

        // Clica no botão de login com resource-id btnLogin
        await authScreen.tapLoginButton();

        // Verifica se o botão btnAppBarLogin não está mais visível (login bem-sucedido)
        await authScreen.waitForLoginAppBarButtonNotVisible();
    });

    it("TC-2 Login com senha incorreta para usuário válido", async () => {
        // Navega para a tela de login
        await authScreen.waitForLoginAppBarButtonVisible();
        await authScreen.tapLoginAppBarButton();

        // Preenche o campo de e-mail com o e-mail do usuário
        await authScreen.waitForEmailInputVisible();
        await authScreen.setEmail(APP_USER_EMAIL);

        // Preenche a senha incorreta
        await authScreen.waitForPasswordInputVisible();
        await authScreen.setPassword("senhaerrada");

        // Clica no botão de login
        await authScreen.waitForLoginButtonVisible();
        await authScreen.tapLoginButton();

        // Valida a mensagem de erro "Usuário e senha incorretos ou não cadastrados."
        await authScreen.waitForErrorMessage(
            "Usuário e senha incorretos ou não cadastrados.",
        );
    });

    it("TC-3 Login com e-mail não cadastrado", async () => {
        // Navega para a tela de login
        await authScreen.waitForLoginAppBarButtonVisible();
        await authScreen.tapLoginAppBarButton();

        // Preenche o campo de e-mail com um e-mail não cadastrado
        await authScreen.waitForEmailInputVisible();
        await authScreen.setEmail("naocadastrado@ziyou.com.br");

        // Preenche a senha
        await authScreen.waitForPasswordInputVisible();
        await authScreen.setPassword(APP_USER_PASSWORD);

        // Clica no botão de login
        await authScreen.waitForLoginButtonVisible();
        await authScreen.tapLoginButton();

        // Valida a mensagem de erro "Usuário e senha incorretos ou não cadastrados."
        await authScreen.waitForErrorMessage(
            "Usuário e senha incorretos ou não cadastrados.",
        );
    });

    it("TC-4 Validação de senha com tamanho inferior ao mínimo permitido", async () => {
        // Navega para a tela de login
        await authScreen.waitForLoginAppBarButtonVisible();
        await authScreen.tapLoginAppBarButton();

        // Preenche o campo de e-mail com e-mail válido
        await authScreen.waitForEmailInputVisible();
        await authScreen.setEmail(APP_USER_EMAIL);

        // Preenche a senha com apenas 5 caracteres
        await authScreen.waitForPasswordInputVisible();
        await authScreen.setPassword("abc12");

        // Clica no botão de login
        await authScreen.waitForLoginButtonVisible();
        await authScreen.tapLoginButton();

        // Valida a mensagem de erro "A senha deve ter no mínimo 6 caracteres."
        await authScreen.waitForErrorMessage(
            "A senha deve ter no mínimo 6 caracteres",
        );
    });

    it("TC-87 Login com campo de e-mail e senha vazios", async () => {
        // Navega para a tela de login
        await authScreen.waitForLoginAppBarButtonVisible();
        await authScreen.tapLoginAppBarButton();

        // Não preenche e-mail nem senha e clica no botão de login
        await authScreen.waitForLoginButtonVisible();
        await authScreen.tapLoginButton();

        // Valida a mensagem de erro com content-desc "Email não pode ser vazio"
        await authScreen.waitForErrorMessage("Email não pode ser vazio");
    });

    it("TC-88 Login com campo de e-mail preenchido e senha vazia", async () => {
        // Navega para a tela de login
        await authScreen.waitForLoginAppBarButtonVisible();
        await authScreen.tapLoginAppBarButton();

        // Preenche apenas o campo de e-mail
        await authScreen.waitForEmailInputVisible();
        await authScreen.setEmail(APP_USER_EMAIL);

        // Deixa a senha vazia e clica no botão de login
        await authScreen.waitForLoginButtonVisible();
        await authScreen.tapLoginButton();

        // Valida a mensagem de erro com content-desc "Senha não pode ser vazia"
        await authScreen.waitForErrorMessage("Senha não pode ser vazia");
    });

    it("TC-89 Login com e-mail inválido", async () => {
        // Navega para a tela de login
        await authScreen.waitForLoginAppBarButtonVisible();
        await authScreen.tapLoginAppBarButton();

        // Preenche o campo de e-mail com um valor inválido
        await authScreen.waitForEmailInputVisible();
        await authScreen.setEmail("teste@ziyou");

        // Preenche a senha e clica no botão de login
        await authScreen.waitForPasswordInputVisible();
        await authScreen.setPassword(APP_USER_PASSWORD);

        // Clica no botão de login
        await authScreen.waitForLoginButtonVisible();
        await authScreen.tapLoginButton();

        // Valida a mensagem de erro com content-desc "Email inválido"
        await authScreen.waitForErrorMessage("Email inválido");
    });

    it("TC-90 Login com credenciais incorretas ou não cadastradas", async () => {
        // Navega para a tela de login
        await authScreen.waitForLoginAppBarButtonVisible();
        await authScreen.tapLoginAppBarButton();

        // Preenche o campo de e-mail com um usuário não cadastrado
        await authScreen.waitForEmailInputVisible();
        await authScreen.setEmail("test-automantio@mailinator.com");

        // Preenche a senha
        await authScreen.waitForPasswordInputVisible();
        await authScreen.setPassword("test123");

        // Clica no botão de login
        await authScreen.waitForLoginButtonVisible();
        await authScreen.tapLoginButton();

        // Valida a mensagem de erro "Usuário sem assinatura ativa"
        await authScreen.waitForErrorMessage("Usuário sem assinatura ativa.");
    });

    it("TC-91 Recuperação de senha sem fornecer o e-mail", async () => {
        // Navega para a tela de login
        await authScreen.waitForLoginAppBarButtonVisible();
        await authScreen.tapLoginAppBarButton();

        // Não preenche o e-mail e clica em "Esqueceu sua senha?"
        await authScreen.tapForgotPasswordLink();

        // Valida a mensagem de erro "Por favor, informe seu e-mail"
        await authScreen.waitForErrorMessage("Por favor, informe seu e-mail");
    });

    it("TC-86 Login como novo usuário", async () => {
        // Provisiona um novo usuário com assinatura ativa via API
        let newUser: ProvisionedUser;
        try {
            newUser = await provisionNewUser({
                documentNumber: generateValidCpf(),
            });
        } catch (error) {
            throw new Error(
                `Falha ao provisionar novo usuário via API: ${error}`,
            );
        }

        // Navega para a tela de login
        await authScreen.waitForLoginAppBarButtonVisible();
        await authScreen.tapLoginAppBarButton();

        // Preenche o campo de e-mail com o e-mail do novo usuário
        await authScreen.waitForEmailInputVisible();
        await authScreen.setEmail(newUser.email);

        // Preenche a senha do novo usuário
        await authScreen.waitForPasswordInputVisible();
        await authScreen.setPassword(newUser.password);

        // Clica no botão de login
        await authScreen.waitForLoginButtonVisible();
        await authScreen.tapLoginButton();

        // Verifica se a tela de boas-vindas é exibida com o nome do usuário
        await authScreen.waitForWelcomeMessage(`${newUser.firstname}!`);

        // Clica no botão "Avançar"
        await authScreen.tapAdvanceButton();

        // Verifica se o botão btnAppBarLogin não está mais visível (redirecionou para Home)
        await authScreen.waitForBluetoothScreen();
    });
});
