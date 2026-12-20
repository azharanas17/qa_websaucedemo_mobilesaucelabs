Feature: Product Inventory

  As a logged in user
  I want to view and manage products
  So that I can shop for items

  Background:
    Given the user is on the login page
    When the user logs in with username "standard_user" and password "secret_sauce"
    Then the user should be redirected to the inventory page

  @smoke
  Scenario: Inventory displays the full product catalogue
    Then the inventory should list exactly these products:
      | name                              | price  |
      | Sauce Labs Backpack               | $29.99 |
      | Sauce Labs Bike Light             | $9.99  |
      | Sauce Labs Bolt T-Shirt           | $15.99 |
      | Sauce Labs Fleece Jacket          | $49.99 |
      | Sauce Labs Onesie                 | $7.99  |
      | Test.allTheThings() T-Shirt (Red) | $15.99 |
    And every product should show a visible name, price and add to cart button

  @sorting
  Scenario: Sort products by name A to Z
    # A to Z is the default order, so sort Z to A first.
    # Otherwise this passes even if A to Z sorting does nothing.
    Given the user sorts products by "za"
    And product names should be in descending order
    When the user sorts products by "az"
    Then the selected sort option should be "az"
    And product names should be in ascending order

  @sorting
  Scenario: Sort products by name Z to A
    When the user sorts products by "za"
    Then product names should be in descending order

  @sorting
  Scenario: Sort products by price low to high
    When the user sorts products by "lohi"
    Then product prices should be in ascending order

  @sorting
  Scenario: Sort products by price high to low
    When the user sorts products by "hilo"
    Then product prices should be in descending order
