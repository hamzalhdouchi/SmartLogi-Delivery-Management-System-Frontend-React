describe('Login Flow', () => {
    beforeEach(() => {
        cy.visit('/login');
    });

    it('should display login form', () => {
        cy.get('h2').should('contain', 'Connexion');
        cy.get('form').should('exist');
    });

    it('should show error for invalid credentials', () => {
        cy.get('input[formControlName="username"]').type('invalid@test.com');
        cy.get('input[formControlName="password"]').type('wrongpassword');
        cy.get('button[type="submit"]').click();

        // Dependent on how error is shown (toast or alert)
        // Assuming toast or error message in UI
        cy.contains('Identifiants incorrects').should('be.visible');
    });

    it('should redirect to dashboard on success', () => {
        // Mock the API call
        cy.intercept('POST', '**/auth/login', {
            statusCode: 200,
            body: {
                token: 'fake-jwt-token',
                userDetail: {
                    id: 1,
                    email: 'test@test.com',
                    nom: 'Test',
                    prenom: 'User',
                    role: 'ROLE_CLIENT'
                }
            }
        }).as('loginRequest');

        cy.get('input[formControlName="username"]').type('test@test.com');
        cy.get('input[formControlName="password"]').type('password123');
        cy.get('button[type="submit"]').click();

        cy.wait('@loginRequest');
        cy.url().should('include', '/dashboard');
    });
});
