import csv
import random

MONTHS = ["January", "February", "March", "April", "May", "June",
          "July", "August", "September", "October", "November", "December"]


def monthly_random_finances(min_value, max_value):
    """Return a list of dicts (January-December) with random income, expense and savings."""
    data = []
    for month in MONTHS:
        income = random.randint(min_value, max_value)
        expense = random.randint(min_value, max_value)
        data.append({
            "month": month,
            "income": income,
            "expense": expense,
            "savings": income - expense,
        })
    return data


def ask_whole_number(prompt, default):
    """Ask for a non-negative whole number; Enter returns the default."""
    while True:
        text = input(f"{prompt} (Enter for {default}): ").strip()
        if text == "":
            return default
        try:
            value = int(text)
        except ValueError:
            print("  Please enter a whole number (e.g. 250).")
            continue
        if value < 0:
            print("  The value cannot be negative.")
            continue
        return value


def ask_range():
    """Ask for minimum and maximum until the range is valid."""
    while True:
        min_value = ask_whole_number("Minimum value", 10)
        max_value = ask_whole_number("Maximum value", 5000)
        if min_value > max_value:
            print(f"  Minimum ({min_value}) cannot be higher than maximum ({max_value}). Try again.")
            continue
        return min_value, max_value


def usd(amount):
    """Format a number as USD, e.g. -$1,234."""
    sign = "-" if amount < 0 else ""
    return f"{sign}${abs(amount):,}"


def print_table(data):
    """Print the monthly data as an aligned table."""
    header = f"{'Month':<12}{'Income':>14}{'Expense':>14}{'Savings':>14}"
    print()
    print(header)
    print("-" * len(header))
    for row in data:
        print(f"{row['month']:<12}{usd(row['income']):>14}"
              f"{usd(row['expense']):>14}{usd(row['savings']):>14}")
    print("-" * len(header))


def print_summary(data):
    """Print totals and the best/worst savings months."""
    total_income = sum(r["income"] for r in data)
    total_expense = sum(r["expense"] for r in data)
    total_savings = sum(r["savings"] for r in data)
    best = max(data, key=lambda r: r["savings"])
    worst = min(data, key=lambda r: r["savings"])

    print(f"Total income:    {usd(total_income)}")
    print(f"Total expense:   {usd(total_expense)}")
    print(f"Total savings:   {usd(total_savings)}")
    print(f"Highest savings: {best['month']} ({usd(best['savings'])})")
    print(f"Lowest savings:  {worst['month']} ({usd(worst['savings'])})")


def save_csv(data, filename="finances.csv"):
    """Save the monthly data to a CSV file."""
    with open(filename, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=["month", "income", "expense", "savings"])
        writer.writeheader()
        writer.writerows(data)


def main():
    min_value, max_value = ask_range()
    data = monthly_random_finances(min_value, max_value)
    print_table(data)
    print_summary(data)
    save_csv(data)
    print("\nSaved to finances.csv")


if __name__ == "__main__":
    main()
