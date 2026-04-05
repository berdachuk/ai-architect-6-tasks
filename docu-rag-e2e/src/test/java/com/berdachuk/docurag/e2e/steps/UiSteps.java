package com.berdachuk.docurag.e2e.steps;

import com.berdachuk.docurag.e2e.ui.PlaywrightContext;
import com.berdachuk.docurag.e2e.ui.PlaywrightHooks;
import com.microsoft.playwright.Locator;
import com.microsoft.playwright.Page;
import com.microsoft.playwright.options.AriaRole;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;

import static org.assertj.core.api.Assertions.assertThat;

public class UiSteps {

    private final PlaywrightContext playwright;

    public UiSteps(PlaywrightContext playwright) {
        this.playwright = playwright;
    }

    private Page currentPage() {
        Page p = playwright.getPage();
        assertThat(p).isNotNull();
        return p;
    }

    @Given("I open the UI path {string}")
    public void openPath(String path) {
        String base = PlaywrightHooks.uiBase().replaceAll("/$", "");
        String p = path.startsWith("/") ? path : "/" + path;
        currentPage()
                .navigate(
                        base + p,
                        new Page.NavigateOptions()
                                .setWaitUntil(PlaywrightHooks.navigationWaitUntil())
                                .setTimeout(90_000));
    }

    @Then("the page shows the medical disclaimer fragment")
    public void disclaimerVisible() {
        assertThat(currentPage().content()).contains("Medical disclaimer:");
    }

    @Then("the title contains {string}")
    public void titleContains(String fragment) {
        assertThat(currentPage().title()).contains(fragment);
    }

    @When("I submit the question {string} on the QA page")
    public void submitQuestion(String question) {
        currentPage().locator("textarea[name='question']").fill(question);
        currentPage()
                .locator("button[type='submit']")
                .click(new Locator.ClickOptions().setNoWaitAfter(true));
    }

    @Then("the QA page shows an answer heading")
    public void answerHeading() {
        // Substring match would also hit "Question answering" (contains "answer"); require exact name.
        currentPage()
                .getByRole(AriaRole.HEADING, new Page.GetByRoleOptions().setName("Answer").setExact(true))
                .waitFor();
    }
}
